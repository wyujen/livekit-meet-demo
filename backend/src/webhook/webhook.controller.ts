// src/livekit/webhook.controller.ts
import { Controller, Post, Body, Headers, HttpCode, Logger, UnauthorizedException, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { Room } from 'livekit-server-sdk';
import { DataGateway, SocketSendEvent } from 'src/socket/data.gateway.socket';

export const WebhookEvent = {
    RoomStarted: 'room_started',
    RoomFinished: 'room_finished',

    participant_joined: 'participant_joined',
    participant_left: 'participant_left'

}

@Controller('livekit/webhook')
export class LivekitWebhookController {

    constructor(
        private readonly dataGateway: DataGateway
    ) { }

    // private readonly logger = new Logger(LivekitWebhookController.name);

    @Post()
    @HttpCode(200) // LiveKit 只需要你 200 OK 就好
    handleWebhook(@Body() body: any, @Headers('authorization') authHeader: string) {
        // this.logger.log('📥 Webhook received:', JSON.stringify(body, null, 2));
        // this.logger.log(`🔐 Authorization Header: ${authHeader}`);

        // ✅ 這裡你可以驗證 authHeader，確保來源可信（建議加上）
        // if (authHeader !== process.env.LIVEKIT_WEBHOOK_SECRET) {
        //     throw new UnauthorizedException('Invalid webhook key');
        //   }
        // ✅ 你可以依據事件類型進行處理：
        this._dataEventHandle(body)
        return { received: true };
    }

    private _dataEventHandle(payload: { event: string, data: any }) {
        const strategy: Map<string, Function> = new Map();
        // console.log("_dataEventHandle---> ", payload)

        strategy.set(WebhookEvent.RoomStarted, (room: Room) => {
            this.dataGateway.sendAll(SocketSendEvent.AddRoom, [room])
        });

        strategy.set(WebhookEvent.RoomFinished, (room: Room) => {
            this.dataGateway.sendAll(SocketSendEvent.RemoveRoom, [room])
        })

        if (!strategy.has(payload.event)) {
            console.warn('[WeebHook] No strategy handle event : ', payload.event);
            return
        }
        (<Function>strategy.get(payload.event))(payload.data);
    }

}
// room start

// [Nest] 49602  - 2025/05/11 下午5:05:24     LOG [LivekitWebhookController] {
//     "event": "room_started",
//     "room": {
//       "sid": "RM_LVh8wpCJBbNm",
//       "name": "802b0570-8474-4376-9c83-a347fce9b993",
//       "emptyTimeout": 300,
//       "departureTimeout": 20,
//       "maxParticipants": 20,
//       "creationTime": "1746954323",
//       "creationTimeMs": "1746954323897",
//       "enabledCodecs": [
//         {
//           "mime": "audio/red"
//         },
//         {
//           "mime": "video/H264"
//         },
//         {
//           "mime": "video/VP8"
//         },
//         {
//           "mime": "video/VP9"
//         },
//         {
//           "mime": "video/AV1"
//         },
//         {
//           "mime": "audio/opus"
//         }
//       ],
//       "metadata": "{\"displayName\":\"testRoom\"}",
//       "version": {
//         "unixMicro": "1746954323989008"
//       }
//     },
//     "id": "EV_V82j6RXXruae",
//     "createdAt": "1746954324"
//   }

// room finished

// [Nest] 49602  - 2025/05/11 下午5:04:10     LOG [LivekitWebhookController] {
//     "event": "room_finished",
//     "room": {
//       "sid": "RM_itiqfZtGBSGc",
//       "name": "6057beaa-cb7e-4b8a-b3ea-ddd57adef2ce",
//       "emptyTimeout": 300,
//       "departureTimeout": 20,
//       "maxParticipants": 20,
//       "creationTime": "1746954118",
//       "creationTimeMs": "1746954118446",
//       "enabledCodecs": [
//         {
//           "mime": "audio/red"
//         },
//         {
//           "mime": "video/H264"
//         },
//         {
//           "mime": "video/VP8"
//         },
//         {
//           "mime": "video/VP9"
//         },
//         {
//           "mime": "video/AV1"
//         },
//         {
//           "mime": "audio/opus"
//         }
//       ],
//       "metadata": "{\"displayName\":\"testRoom\"}",
//       "version": {
//         "unixMicro": "1746954118586345"
//       }
//     },
//     "id": "EV_RoQQfunEnEqH",
//     "createdAt": "1746954250"
//   }

