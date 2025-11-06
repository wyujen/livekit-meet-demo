import { Injectable } from '@nestjs/common';
import { AccessToken, RoomServiceClient } from 'livekit-server-sdk';

@Injectable()
export class MemberService {

    private apiKey = process.env.LIVEKIT_API_KEY!;
        private apiSecret = process.env.LIVEKIT_API_SECRET!;
        private apiHost = process.env.LIVEKIT_HOST!;
    
        private readonly client: RoomServiceClient;
    
        constructor() {
            this.client = new RoomServiceClient(
                this.apiHost,
                this.apiKey,
                this.apiSecret
            );
        }


    async createAdminToken(operatorId: string) {
        const token = new AccessToken(this.apiKey, this.apiSecret, {
            identity: operatorId, // 呼叫者身份
        });
        token.addGrant({ roomAdmin: true });
        return token.toJwt();
    }
    async deleteMemberInRoom(roomName: string, identity: string, operatorId: string): Promise<any> {
        // console.log('kick member', roomName, identity, operatorId)
        await this.client.removeParticipant(roomName, identity);

        return {id:identity, isKick:true}
    }
}
