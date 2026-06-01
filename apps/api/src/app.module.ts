import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AdminModule } from './admin/admin.module';
import { HealthController } from './health.controller';
import { AuthModule } from './auth/auth.module';
import { CatalogModule } from './catalog/catalog.module';
import { CheckoutModule } from './checkout/checkout.module';
import { ComplianceModule } from './compliance/compliance.module';
import { LiveModule } from './live/live.module';
import { OrdersModule } from './orders/orders.module';
import { PrismaModule } from './prisma/prisma.module';
import { RealtimeModule } from './realtime/realtime.module';
import { RedisModule } from './redis/redis.module';
import { SellersModule } from './sellers/sellers.module';
import { StripeModule } from './stripe/stripe.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '../../.env'] }),
    PrismaModule,
    RedisModule,
    AuthModule,
    UsersModule,
    SellersModule,
    CatalogModule,
    LiveModule,
    RealtimeModule,
    CheckoutModule,
    OrdersModule,
    StripeModule,
    ComplianceModule,
    AdminModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
