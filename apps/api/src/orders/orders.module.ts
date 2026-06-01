import { Module } from '@nestjs/common';
import { SellersModule } from '../sellers/sellers.module';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [SellersModule],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
