import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';
import { Alert } from '../../domain/entities/alert.entity';

/**
 * Gateway Socket.IO (namespace /alerts).
 * Autentica el handshake con JWT y une cada socket a una room por usuario, de modo
 * que una alerta disparada se emite SOLO a su dueño (no broadcast a todos).
 */
@WebSocketGateway({ cors: { origin: '*' }, namespace: '/alerts' })
export class AlertsGateway implements OnGatewayInit, OnGatewayConnection {
  private readonly logger = new Logger(AlertsGateway.name);

  @WebSocketServer()
  server: Server;

  constructor(private readonly jwtService: JwtService) {}

  afterInit() {
    this.logger.log('Alerts WebSocket Gateway inicializado (/alerts)');
  }

  handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token as string | undefined;
      const payload = this.jwtService.verify<{ sub: string }>(token ?? '');
      void client.join(`user:${payload.sub}`);
    } catch {
      client.disconnect();
    }
  }

  emitTriggered(alert: Alert): void {
    this.server.to(`user:${alert.userId}`).emit('alert-triggered', alert);
  }
}
