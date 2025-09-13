import { 
  Controller, 
  All, 
  Req, 
  Res, 
  UseGuards,
  HttpStatus
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ProxyService } from './proxy.service';
import { AuthGuard } from '../auth/auth.guard';
import { Public } from '../common/public.decorator';

@ApiTags('Proxy')
@Controller()
@UseGuards(AuthGuard)
export class ProxyController {
  constructor(private readonly proxyService: ProxyService) {}

  @All('auth/*')
  @Public()
  @ApiOperation({ summary: 'Proxy para el servicio de autenticación' })
  @ApiResponse({ status: 200, description: 'Petición procesada correctamente' })
  async proxyAuth(@Req() req: Request, @Res() res: Response) {
    const path = req.url.replace('/api/auth', '');
    
    try {
      const response = await this.proxyService.proxyRequest(
        'auth',
        path,
        req.method,
        req.body,
        req.headers
      );
      
      res.status(response.status).json(response.data);
    } catch (error) {
      this.handleProxyError(error, res);
    }
  }

  @All('tasks/*')
  @ApiOperation({ summary: 'Proxy para el servicio de tareas' })
  @ApiResponse({ status: 200, description: 'Petición procesada correctamente' })
  async proxyTasks(@Req() req: Request, @Res() res: Response) {
    const path = req.url.replace('/api/tasks', '');
    
    try {
      const response = await this.proxyService.proxyRequest(
        'tasks',
        path,
        req.method,
        req.body,
        {
          ...req.headers,
          'x-user-id': (req as any).user?.id,
          'x-user-email': (req as any).user?.email,
        }
      );
      
      res.status(response.status).json(response.data);
    } catch (error) {
      this.handleProxyError(error, res);
    }
  }

  @All('users/*')
  @ApiOperation({ summary: 'Proxy para el servicio de usuarios' })
  @ApiResponse({ status: 200, description: 'Petición procesada correctamente' })
  async proxyUsers(@Req() req: Request, @Res() res: Response) {
    const path = req.url.replace('/api/users', '');
    
    try {
      const response = await this.proxyService.proxyRequest(
        'users',
        path,
        req.method,
        req.body,
        {
          ...req.headers,
          'x-user-id': (req as any).user?.id,
          'x-user-email': (req as any).user?.email,
        }
      );
      
      res.status(response.status).json(response.data);
    } catch (error) {
      this.handleProxyError(error, res);
    }
  }

  private handleProxyError(error: any, res: Response) {
    if (error.response) {
      // El microservicio respondió con un error
      res.status(error.response.status).json(error.response.data);
    } else if (error.message?.includes('no disponible')) {
      // Servicio no disponible
      res.status(HttpStatus.SERVICE_UNAVAILABLE).json({
        message: error.message,
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
      });
    } else {
      // Error interno del gateway
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        message: 'Error interno del servidor',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      });
    }
  }
}
