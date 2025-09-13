import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Verificar estado del API Gateway' })
  @ApiResponse({ 
    status: 200, 
    description: 'API Gateway está funcionando correctamente',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'OK' },
        message: { type: 'string', example: 'API Gateway está funcionando correctamente' },
        timestamp: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
        version: { type: 'string', example: '1.0.0' }
      }
    }
  })
  getHealth() {
    return {
      status: 'OK',
      message: 'API Gateway está funcionando correctamente',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      services: {
        auth: process.env.AUTH_SERVICE_URL || 'http://auth-service:3001',
        tasks: process.env.TASKS_SERVICE_URL || 'http://tasks-service:3002',
        users: process.env.USERS_SERVICE_URL || 'http://users-service:3003',
      }
    };
  }
}
