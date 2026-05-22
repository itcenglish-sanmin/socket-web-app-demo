import {Module} from '@nestjs/common';
import {HealthController} from './health.controller';
import {RoomsService} from './rooms/rooms.service';
import {ShareGateway} from './share/share.gateway';

@Module({
    controllers: [HealthController],
    providers: [RoomsService, ShareGateway],
})
export class AppModule {}
