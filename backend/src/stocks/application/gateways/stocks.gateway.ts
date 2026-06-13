import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
} from '@nestjs/websockets';
import { Logger, OnModuleDestroy } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';
import { Subscription } from 'rxjs';
import { MarketStreamService } from '../../domain/services/market-stream.service';
import { PriceTick } from '../../domain/entities/price-tick.entity';

/**
 * Gateway Socket.IO (namespace /stocks).
 * Reemite cada tick del MarketStream a los clientes conectados para la lista y el
 * gráfico en tiempo real.
 */
@WebSocketGateway({ cors: { origin: '*' }, namespace: '/stocks' })
export class StocksGateway
  implements OnGatewayInit, OnGatewayConnection, OnModuleDestroy
{
  private readonly logger = new Logger(StocksGateway.name);
  private subscription?: Subscription;

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly marketStream: MarketStreamService,
    private readonly jwtService: JwtService,
  ) {}

  handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token as string | undefined;
      this.jwtService.verify(token ?? '');
    } catch {
      client.disconnect();
    }
  }

  afterInit() {
    this.subscription = this.marketStream.stream$.subscribe((tick) =>
      this.emitPrice(tick),
    );
    this.logger.log('Stocks WebSocket Gateway inicializado (/stocks)');
  }

  onModuleDestroy() {
    this.subscription?.unsubscribe();
  }

  emitPrice(tick: PriceTick): void {
    this.server.emit('price', tick);
  }
}
