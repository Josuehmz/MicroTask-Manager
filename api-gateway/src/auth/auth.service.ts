import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class AuthService {
  private readonly authServiceUrl: string;

  constructor(private configService: ConfigService) {
    this.authServiceUrl = this.configService.get<string>('AUTH_SERVICE_URL') || 'http://auth-service:3001';
  }

  async validateToken(token: string): Promise<any> {
    try {
      const response = await axios.post(
        `${this.authServiceUrl}/auth/validate`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          timeout: 5000,
        }
      );

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        throw new UnauthorizedException('Token inválido o expirado');
      }
      
      if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
        throw new Error('Servicio de autenticación no disponible');
      }
      
      throw new UnauthorizedException('Error al validar token');
    }
  }

  async refreshToken(refreshToken: string): Promise<any> {
    try {
      const response = await axios.post(
        `${this.authServiceUrl}/auth/refresh`,
        { refreshToken },
        { timeout: 5000 }
      );

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        throw new UnauthorizedException('Refresh token inválido');
      }
      
      throw new Error('Error al refrescar token');
    }
  }
}
