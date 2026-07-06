const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Travel Journal System API',
      version: '1.0.0',
      description: 'API documentation for Travel Journal System - A fullstack web application for documenting personal travel experiences',
      contact: {
        name: 'Support',
        email: 'support@traveljournal.com',
      },
      license: {
        name: 'ISC',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000/api',
        description: 'Development server',
      },
      {
        url: 'https://api.traveljournal.com/api',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT authentication token',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'User ID',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email',
            },
            name: {
              type: 'string',
              description: 'User name',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Trip: {
          type: 'object',
          required: ['title', 'startDate', 'location'],
          properties: {
            id: {
              type: 'string',
            },
            title: {
              type: 'string',
              description: 'Trip title',
            },
            description: {
              type: 'string',
              description: 'Trip description',
            },
            startDate: {
              type: 'string',
              format: 'date-time',
              description: 'Trip start date',
            },
            endDate: {
              type: 'string',
              format: 'date-time',
              description: 'Trip end date',
            },
            location: {
              type: 'string',
              description: 'Trip location',
            },
            destinations: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Destination',
              },
            },
            photos: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Photo',
              },
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Destination: {
          type: 'object',
          required: ['name'],
          properties: {
            id: {
              type: 'string',
            },
            name: {
              type: 'string',
              description: 'Destination name',
            },
            description: {
              type: 'string',
              description: 'Destination description',
            },
            tripId: {
              type: 'string',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Photo: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
            },
            url: {
              type: 'string',
              format: 'uri',
              description: 'Cloudinary photo URL',
            },
            caption: {
              type: 'string',
              description: 'Photo caption',
            },
            tripId: {
              type: 'string',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        BucketList: {
          type: 'object',
          required: ['name'],
          properties: {
            id: {
              type: 'string',
            },
            name: {
              type: 'string',
              description: 'Destination name',
            },
            description: {
              type: 'string',
              description: 'Destination description',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Pagination: {
          type: 'object',
          properties: {
            page: {
              type: 'integer',
              description: 'Current page number',
            },
            limit: {
              type: 'integer',
              description: 'Items per page',
            },
            total: {
              type: 'integer',
              description: 'Total items count',
            },
            totalPages: {
              type: 'integer',
              description: 'Total number of pages',
            },
            hasNextPage: {
              type: 'boolean',
            },
            hasPrevPage: {
              type: 'boolean',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
            },
            errors: {
              type: 'array',
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/v1/*.js'],
};

const specs = swaggerJsdoc(options);

module.exports = specs;
