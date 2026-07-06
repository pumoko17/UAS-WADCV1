import { toast } from 'react-toastify';

/**
 * Error type definitions
 */
export const ErrorTypes = {
  VALIDATION: 'VALIDATION',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  SERVER: 'SERVER',
  NETWORK: 'NETWORK',
  UNKNOWN: 'UNKNOWN',
};

/**
 * Custom error class
 */
export class AppError extends Error {
  constructor(message, type = ErrorTypes.UNKNOWN, statusCode = null, originalError = null) {
    super(message);
    this.type = type;
    this.statusCode = statusCode;
    this.originalError = originalError;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * Error message mapping
 */
const ERROR_MESSAGES = {
  [ErrorTypes.VALIDATION]: 'Please check your input and try again.',
  [ErrorTypes.UNAUTHORIZED]: 'Your session has expired. Please log in again.',
  [ErrorTypes.FORBIDDEN]: 'You do not have permission to perform this action.',
  [ErrorTypes.NOT_FOUND]: 'The requested resource was not found.',
  [ErrorTypes.CONFLICT]: 'This resource already exists.',
  [ErrorTypes.SERVER]: 'Something went wrong on the server. Please try again later.',
  [ErrorTypes.NETWORK]: 'Unable to connect to the server. Please check your internet connection.',
  [ErrorTypes.UNKNOWN]: 'An unexpected error occurred. Please try again.',
};

/**
 * Parse axios error and return structured error
 */
export const parseAxiosError = (error) => {
  // Network error (no response from server)
  if (!error.response) {
    if (error.message === 'Network Error' || error.code === 'ECONNABORTED') {
      return new AppError(
        'Unable to connect to the server',
        ErrorTypes.NETWORK,
        null,
        error
      );
    }
    return new AppError(
      'Network error occurred',
      ErrorTypes.NETWORK,
      null,
      error
    );
  }

  const { status, data } = error.response;

  // Map HTTP status codes to error types
  switch (status) {
    case 400:
      return new AppError(
        data.message || 'Invalid request',
        ErrorTypes.VALIDATION,
        status,
        error
      );

    case 401:
      // Clear auth data on unauthorized
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return new AppError(
        data.message || 'Session expired',
        ErrorTypes.UNAUTHORIZED,
        status,
        error
      );

    case 403:
      return new AppError(
        data.message || 'Access denied',
        ErrorTypes.FORBIDDEN,
        status,
        error
      );

    case 404:
      return new AppError(
        data.message || 'Resource not found',
        ErrorTypes.NOT_FOUND,
        status,
        error
      );

    case 409:
      return new AppError(
        data.message || 'Resource already exists',
        ErrorTypes.CONFLICT,
        status,
        error
      );

    case 500:
    case 502:
    case 503:
    case 504:
      return new AppError(
        data.message || 'Server error',
        ErrorTypes.SERVER,
        status,
        error
      );

    default:
      return new AppError(
        data.message || 'An error occurred',
        ErrorTypes.UNKNOWN,
        status,
        error
      );
  }
};

/**
 * Handle error with toast notification and logging
 */
export const handleError = (error, context = '') => {
  console.error(`[${context}] Error:`, error);

  const appError = error instanceof AppError ? error : parseAxiosError(error);

  // Get appropriate message
  const userMessage = appError.message || ERROR_MESSAGES[appError.type];

  // Show toast notification
  showErrorToast(userMessage, appError.type);

  // Log error details for debugging
  if (process.env.NODE_ENV === 'development') {
    console.error('[AppError Details]', {
      type: appError.type,
      statusCode: appError.statusCode,
      message: appError.message,
      timestamp: appError.timestamp,
      context,
      originalError: appError.originalError,
    });
  }

  return appError;
};

/**
 * Show error toast with appropriate styling
 */
const showErrorToast = (message, errorType) => {
  const toastConfig = {
    position: 'top-right',
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
  };

  switch (errorType) {
    case ErrorTypes.UNAUTHORIZED:
      toast.warning(message, toastConfig);
      break;

    case ErrorTypes.VALIDATION:
      toast.info(message, {
        ...toastConfig,
        autoClose: 4000,
      });
      break;

    case ErrorTypes.NETWORK:
      toast.error('Connection Error: ' + message, {
        ...toastConfig,
        autoClose: 6000,
      });
      break;

    case ErrorTypes.SERVER:
      toast.error('Server Error: ' + message, {
        ...toastConfig,
        autoClose: 6000,
      });
      break;

    default:
      toast.error(message, toastConfig);
  }
};

/**
 * Retry failed request with exponential backoff
 */
export const retryRequest = async (
  fn,
  maxRetries = 3,
  delayMs = 1000,
  backoffMultiplier = 2
) => {
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Don't retry on 4xx errors (except 408, 429)
      const status = error.response?.status;
      if (
        status &&
        status >= 400 &&
        status < 500 &&
        status !== 408 &&
        status !== 429
      ) {
        throw error;
      }

      // Don't retry on last attempt
      if (attempt === maxRetries) {
        break;
      }

      // Wait before retrying
      const waitTime = delayMs * Math.pow(backoffMultiplier, attempt - 1);
      console.warn(
        `[Retry ${attempt}/${maxRetries}] Request failed. Retrying in ${waitTime}ms...`
      );
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }

  throw lastError;
};

/**
 * Validate form data before submission
 */
export const validateFormData = (data, schema) => {
  const errors = {};

  Object.keys(schema).forEach((field) => {
    const value = data[field];
    const rules = schema[field];

    // Check required
    if (rules.required && !value) {
      errors[field] = `${field} is required`;
      return;
    }

    // Check min length
    if (rules.minLength && value && value.length < rules.minLength) {
      errors[field] = `${field} must be at least ${rules.minLength} characters`;
      return;
    }

    // Check max length
    if (rules.maxLength && value && value.length > rules.maxLength) {
      errors[field] = `${field} must be less than ${rules.maxLength} characters`;
      return;
    }

    // Check email format
    if (rules.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        errors[field] = 'Invalid email format';
        return;
      }
    }

    // Check custom validator
    if (rules.validate && !rules.validate(value)) {
      errors[field] = rules.validateMessage || `${field} is invalid`;
    }
  });

  return errors;
};

/**
 * Extract validation errors from API response
 */
export const extractValidationErrors = (error) => {
  const appError = error instanceof AppError ? error : parseAxiosError(error);

  if (appError.type === ErrorTypes.VALIDATION) {
    const fieldErrors = {};

    // If API returns array of errors with field information
    if (appError.originalError?.response?.data?.errors) {
      appError.originalError.response.data.errors.forEach((err) => {
        if (err.path) {
          fieldErrors[err.path[0]] = err.msg || 'Invalid value';
        }
      });
    }

    return fieldErrors;
  }

  return {};
};

export default {
  ErrorTypes,
  AppError,
  parseAxiosError,
  handleError,
  retryRequest,
  validateFormData,
  extractValidationErrors,
};
