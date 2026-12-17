const errorResponse = {
  description: 'Error',
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorResponse' },
    },
  },
};

export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Temple Backend API',
    version: '0.1.0',
    description: 'MVP backend for the Temple app.',
  },
  servers: [{ url: 'http://localhost:8000', description: 'Local' }],
  tags: [
    { name: 'System', description: 'Service status endpoints' },
    { name: 'Admin Auth', description: 'Admin authentication and profile' },
    { name: 'Admin Management', description: 'Super admin management of admin accounts' },
  ],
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
    '/api/admin/auth/login': {
      post: {
        tags: ['Admin Auth'],
        summary: 'Admin login',
        description: 'Authenticates an admin with email and password and returns access and refresh tokens.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    message: { type: 'string', example: 'Login successful' },
                    data: { $ref: '#/components/schemas/AuthSession' },
                  },
                },
              },
            },
          },
          '400': errorResponse,
          '401': errorResponse,
          '403': errorResponse,
        },
      },
    },
    '/api/admin/auth/refresh': {
      post: {
        tags: ['Admin Auth'],
        summary: 'Refresh tokens',
        description: 'Rotates the refresh token and returns a new access and refresh token pair.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RefreshRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Tokens refreshed',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    message: { type: 'string', example: 'Tokens refreshed' },
                    data: { $ref: '#/components/schemas/AuthSession' },
                  },
                },
              },
            },
          },
          '400': errorResponse,
          '401': errorResponse,
          '403': errorResponse,
        },
      },
    },
    '/api/admin/auth/logout': {
      post: {
        tags: ['Admin Auth'],
        summary: 'Admin logout',
        description:
          'Revokes the supplied refresh token. If no refreshToken is supplied, all active sessions for the admin are revoked.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LogoutRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Logout successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    message: { type: 'string', example: 'Logout successful' },
                    data: {
                      type: 'object',
                      properties: {
                        revokedSessions: { type: 'integer', example: 1 },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': errorResponse,
          '401': errorResponse,
        },
      },
    },
    '/api/admin/auth/me': {
      get: {
        tags: ['Admin Auth'],
        summary: 'Get current admin profile',
        description: 'Returns the profile of the authenticated admin.',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Admin profile fetched',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    message: { type: 'string', example: 'Admin profile fetched' },
                    data: { $ref: '#/components/schemas/Admin' },
                  },
                },
              },
            },
          },
          '401': errorResponse,
        },
      },
    },
    '/api/admins': {
      post: {
        tags: ['Admin Management'],
        summary: 'Create admin',
        description: 'SUPER_ADMIN only. Creates a new admin account.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateAdminRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Admin created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AdminResponse' },
              },
            },
          },
          '400': errorResponse,
          '401': errorResponse,
          '403': errorResponse,
          '409': errorResponse,
        },
      },
      get: {
        tags: ['Admin Management'],
        summary: 'List admins',
        description: 'SUPER_ADMIN only. Returns all admin accounts.',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Admins fetched',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AdminListResponse' },
              },
            },
          },
          '401': errorResponse,
          '403': errorResponse,
        },
      },
    },
    '/api/admins/{id}': {
      get: {
        tags: ['Admin Management'],
        summary: 'View admin details',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': {
            description: 'Admin fetched',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AdminResponse' },
              },
            },
          },
          '401': errorResponse,
          '403': errorResponse,
          '404': errorResponse,
        },
      },
      put: {
        tags: ['Admin Management'],
        summary: 'Update admin',
        description: 'Updates name and/or email.',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateAdminRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Admin updated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AdminResponse' },
              },
            },
          },
          '400': errorResponse,
          '401': errorResponse,
          '403': errorResponse,
          '404': errorResponse,
          '409': errorResponse,
        },
      },
      delete: {
        tags: ['Admin Management'],
        summary: 'Delete admin',
        description: 'Deletes an admin account. You cannot delete your own account.',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'Admin deleted' },
          '400': errorResponse,
          '401': errorResponse,
          '403': errorResponse,
          '404': errorResponse,
        },
      },
    },
    '/api/admins/{id}/role': {
      patch: {
        tags: ['Admin Management'],
        summary: 'Assign admin role',
        description: 'Changes the admin role. You cannot change your own role.',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RoleRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Admin role updated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AdminResponse' },
              },
            },
          },
          '400': errorResponse,
          '401': errorResponse,
          '403': errorResponse,
          '404': errorResponse,
        },
      },
    },
    '/api/admins/{id}/status': {
      patch: {
        tags: ['Admin Management'],
        summary: 'Activate / deactivate admin',
        description: 'You cannot deactivate your own account.',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/StatusRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Admin activated / deactivated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AdminResponse' },
              },
            },
          },
          '400': errorResponse,
          '401': errorResponse,
          '403': errorResponse,
          '404': errorResponse,
        },
      },
    },
    '/api/admins/{id}/permissions': {
      patch: {
        tags: ['Admin Management'],
        summary: 'Manage admin permissions',
        description: 'Replaces the admin permission list. SUPER_ADMIN bypasses permission checks.',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PermissionsRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Admin permissions updated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AdminResponse' },
              },
            },
          },
          '400': errorResponse,
          '401': errorResponse,
          '403': errorResponse,
          '404': errorResponse,
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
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
      ErrorResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'fail' },
          statusCode: { type: 'integer', example: 401 },
          message: { type: 'string', example: 'Invalid or expired access token' },
        },
        required: ['status', 'statusCode', 'message'],
      },
      Admin: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string', example: 'Super Admin' },
          email: { type: 'string', format: 'email', example: 'admin@temple.local' },
          role: { type: 'string', enum: ['SUPER_ADMIN', 'ADMIN', 'STAFF'] },
          permissions: { type: 'array', items: { type: 'string' }, example: ['poojas:manage'] },
          isActive: { type: 'boolean' },
          lastLoginAt: { type: 'string', format: 'date-time', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'admin@temple.local' },
          password: { type: 'string', format: 'password', example: 'Admin@12345' },
        },
      },
      RefreshRequest: {
        type: 'object',
        required: ['refreshToken'],
        properties: {
          refreshToken: { type: 'string' },
        },
      },
      LogoutRequest: {
        type: 'object',
        properties: {
          refreshToken: { type: 'string', description: 'Omit to revoke all active sessions.' },
        },
      },
      AuthSession: {
        type: 'object',
        properties: {
          admin: { $ref: '#/components/schemas/Admin' },
          accessToken: { type: 'string' },
          refreshToken: { type: 'string' },
        },
      },
      AdminResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'success' },
          message: { type: 'string' },
          data: { $ref: '#/components/schemas/Admin' },
        },
      },
      AdminListResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'success' },
          message: { type: 'string' },
          data: {
            type: 'array',
            items: { $ref: '#/components/schemas/Admin' },
          },
        },
      },
      CreateAdminRequest: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', example: 'Temple Admin' },
          email: { type: 'string', format: 'email', example: 'staff@temple.local' },
          password: { type: 'string', format: 'password', minLength: 8 },
          role: { type: 'string', enum: ['SUPER_ADMIN', 'ADMIN', 'STAFF'], default: 'ADMIN' },
          permissions: {
            type: 'array',
            items: { type: 'string' },
            example: ['poojas:manage'],
          },
        },
      },
      UpdateAdminRequest: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Temple Admin' },
          email: { type: 'string', format: 'email', example: 'staff@temple.local' },
        },
      },
      RoleRequest: {
        type: 'object',
        required: ['role'],
        properties: {
          role: { type: 'string', enum: ['SUPER_ADMIN', 'ADMIN', 'STAFF'] },
        },
      },
      StatusRequest: {
        type: 'object',
        required: ['isActive'],
        properties: {
          isActive: { type: 'boolean' },
        },
      },
      PermissionsRequest: {
        type: 'object',
        required: ['permissions'],
        properties: {
          permissions: {
            type: 'array',
            items: { type: 'string' },
            example: ['poojas:manage', 'bookings:manage'],
          },
        },
      },
    },
  },
};
