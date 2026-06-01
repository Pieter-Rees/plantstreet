import { Module, forwardRef } from '@nestjs/common';
import { CheckoutModule } from '../checkout/checkout.module';
import { SellersModule } from '../sellers/sellers.module';
import { LiveAuctionService } from './live-auction.service';
import { LiveController } from './live.controller';
import { LiveService } from './live.service';
import { LiveKitProvider } from './livekit.provider';

@Module({
  imports: [SellersModule, forwardRef(() => CheckoutModule)],
  controllers: [LiveController],
  providers: [
    LiveService,
    LiveAuctionService,
    LiveKitProvider,
    { provide: 'LiveStreamProvider', useExisting: LiveKitProvider },
  ],
  exports: [LiveService, LiveAuctionService],
})
export class LiveModule {}
