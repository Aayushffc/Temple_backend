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
    { name: 'Temple Management', description: 'Temple CRUD, status and admin assignments' },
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
    '/api/admin/permissions': {
      get: {
        tags: ['Admin Management'],
        summary: 'List available permissions',
        description:
          'Returns the permissions seeded in the database. Use these names when assigning permissions to an admin.',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Permissions fetched',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PermissionListResponse' },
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
    '/api/temples': {
      post: {
        tags: ['Temple Management'],
        summary: 'Create temple',
        description: 'SUPER_ADMIN only.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateTempleRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Temple created',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/TempleResponse' } } },
          },
          '400': errorResponse,
          '401': errorResponse,
          '403': errorResponse,
        },
      },
      get: {
        tags: ['Temple Management'],
        summary: 'List temples',
        description: 'SUPER_ADMIN sees all temples. Other admins see only temples assigned to them.',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Temples fetched',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/TempleListResponse' } } },
          },
          '401': errorResponse,
        },
      },
    },
    '/api/temples/{id}': {
      get: {
        tags: ['Temple Management'],
        summary: 'View temple details',
        description: 'SUPER_ADMIN has global access. Other admins must be assigned to the temple.',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': {
            description: 'Temple fetched',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/TempleResponse' } } },
          },
          '401': errorResponse,
          '403': errorResponse,
          '404': errorResponse,
        },
      },
      put: {
        tags: ['Temple Management'],
        summary: 'Update temple',
        description: 'SUPER_ADMIN or an admin assigned to the temple.',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateTempleRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Temple updated',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/TempleResponse' } } },
          },
          '400': errorResponse,
          '401': errorResponse,
          '403': errorResponse,
          '404': errorResponse,
        },
      },
      delete: {
        tags: ['Temple Management'],
        summary: 'Delete temple',
        description: 'SUPER_ADMIN only.',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'Temple deleted' },
          '401': errorResponse,
          '403': errorResponse,
          '404': errorResponse,
        },
      },
    },
    '/api/temples/{id}/status': {
      patch: {
        tags: ['Temple Management'],
        summary: 'Manage temple status',
        description: 'Activate or deactivate a temple. SUPER_ADMIN only.',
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
            description: 'Temple status updated',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/TempleResponse' } } },
          },
          '400': errorResponse,
          '401': errorResponse,
          '403': errorResponse,
          '404': errorResponse,
        },
      },
    },
    '/api/temples/{id}/admins': {
      post: {
        tags: ['Temple Management'],
        summary: 'Assign admin to temple',
        description: 'SUPER_ADMIN only. Idempotent if already assigned.',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/AssignAdminRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Admin assigned to temple',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/TempleResponse' } } },
          },
          '400': errorResponse,
          '401': errorResponse,
          '403': errorResponse,
          '404': errorResponse,
        },
      },
    },
    '/api/temples/{id}/admins/{adminId}': {
      delete: {
        tags: ['Temple Management'],
        summary: 'Remove admin from temple',
        description: 'SUPER_ADMIN only.',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'adminId', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'Admin removed from temple',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/TempleResponse' } } },
          },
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
            example: ['temples:manage', 'poojas:manage'],
          },
        },
      },
      Permission: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string', example: 'temples:manage' },
          description: { type: 'string', example: 'Manage temples and temple admin assignments' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      PermissionListResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'success' },
          message: { type: 'string', example: 'Permissions fetched' },
          data: { type: 'array', items: { $ref: '#/components/schemas/Permission' } },
        },
      },
      Temple: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string', example: 'Sri Temple' },
          description: { type: 'string', nullable: true },
          address: { type: 'string', nullable: true },
          city: { type: 'string', nullable: true },
          state: { type: 'string', nullable: true },
          pincode: { type: 'string', nullable: true },
          phone: { type: 'string', nullable: true },
          email: { type: 'string', nullable: true },
          isActive: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
          admins: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string', format: 'uuid' },
                createdAt: { type: 'string', format: 'date-time' },
                admin: { $ref: '#/components/schemas/Admin' },
              },
            },
          },
        },
      },
      TempleResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'success' },
          message: { type: 'string' },
          data: { $ref: '#/components/schemas/Temple' },
        },
      },
      TempleListResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'success' },
          message: { type: 'string' },
          data: { type: 'array', items: { $ref: '#/components/schemas/Temple' } },
        },
      },
      CreateTempleRequest: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', example: 'Sri Temple' },
          description: { type: 'string' },
          address: { type: 'string' },
          city: { type: 'string' },
          state: { type: 'string' },
          pincode: { type: 'string' },
          phone: { type: 'string' },
          email: { type: 'string', format: 'email' },
          isActive: { type: 'boolean', default: true },
        },
      },
      UpdateTempleRequest: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          address: { type: 'string' },
          city: { type: 'string' },
          state: { type: 'string' },
          pincode: { type: 'string' },
          phone: { type: 'string' },
          email: { type: 'string', format: 'email' },
        },
      },
      AssignAdminRequest: {
        type: 'object',
        required: ['adminId'],
        properties: {
          adminId: { type: 'string', format: 'uuid' },
        },
      },
    },
  },
};
