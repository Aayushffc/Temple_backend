export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Temple Backend API',
    version: '0.1.0',
    description: 'MVP backend for the Temple app.',
  },
  servers: [{ url: 'http://localhost:8000', description: 'Local' }],
  tags: [{ name: 'System', description: 'Service status endpoints' }],
  paths: {
    '/': {
      get: {
        tags: ['System'],
        summary: 'Root',
        description: 'Confirms the service is running.',
        responses: {
          '200': {
            description: 'Service is running',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/StatusResponse' },
              },
            },
          },
        },
      },
    },
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        description: 'Health check endpoint for load balancers / uptime monitors.',
        responses: {
          '200': {
            description: 'Service is healthy',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/StatusResponse' },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      StatusResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'success' },
          message: { type: 'string', example: 'Temple Backend is healthy' },
          timestamp: { type: 'string', format: 'date-time' },
          environment: { type: 'string', example: 'development' },
        },
        required: ['status', 'message', 'timestamp'],
      },
    },
  },
};
