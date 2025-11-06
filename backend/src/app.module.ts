import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { RoomController } from './room/room.controller';
import { RoomService } from './room/room.service';
import { MemberController } from './member/member.controller';
import { MemberService } from './member/member.service';
import { DataGateway } from './socket/data.gateway.socket';
import { LivekitWebhookController } from './webhook/webhook.controller';

@Module({
  imports: [],
  controllers: [
    AppController, 
    RoomController, 
    MemberController,
    LivekitWebhookController
  ],
  providers: [
    AppService, 
    RoomService, 
    MemberService,
    DataGateway
  ],
})
export class AppModule { }
