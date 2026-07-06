/**
 * Parse pagination parameters from request query
 * @param {object} query - Express request.query object
 * @param {number} defaultLimit - Default page limit (default: 10)
 * @param {number} maxLimit - Maximum allowed limit (default: 100)
 * @returns {object} - { skip, take, page, limit }
 */
const parsePaginationParams = (query, defaultLimit = 10, maxLimit = 100) => {
  let page = parseInt(query.page) || 1;
  let limit = parseInt(query.limit) || defaultLimit;

  // Validate and normalize
  page = Math.max(1, page);
  limit = Math.min(Math.max(1, limit), maxLimit);

  const skip = (page - 1) * limit;
  const take = limit;

  return { skip, take, page, limit };
};

/**
 * Build pagination metadata
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @param {number} total - Total items count
 * @returns {object} - Pagination metadata
 */
const buildPaginationMeta = (page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

/**
 * Build paginated response
 * @param {array} data - Array of items
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @param {number} total - Total items count
 * @returns {object} - { data, pagination }
 */
const buildPaginatedResponse = (data, page, limit, total) => {
  const pagination = buildPaginationMeta(page, limit, total);
  return { data, pagination };
};

module.exports = {
  parsePaginationParams,
  buildPaginationMeta,
  buildPaginatedResponse,
};
