import { Injectable } from '@nestjs/common';
import { AccessToken, RoomServiceClient } from 'livekit-server-sdk';
import * as dotenv from 'dotenv';
dotenv.config();

@Injectable()
export class RoomService {
    private apiKey = process.env.LIVEKIT_API_KEY!;
    private apiSecret = process.env.LIVEKIT_API_SECRET!;
    private apiHost = process.env.LIVEKIT_HOST!;

    private readonly client: RoomServiceClient;

    constructor(
    ) {
        this.client = new RoomServiceClient(
            this.apiHost,
            this.apiKey,
            this.apiSecret
        );
    }

    async getRoomList(): Promise<any> {
        const rooms = await this.client.listRooms();
        return rooms;
    }

    async getToken(
        roomName: string,
        userName: string,
        identity: string,
        language: string
    ): Promise<string> {
        // const metadata = {
        //     language
        // }
        const token = new AccessToken(this.apiKey, this.apiSecret, {
            identity: identity,
            name: userName,
            attributes: {
                "user.userLanguage": language 
            }
            // metadata: JSON.stringify(metadata),

        });
        token.addGrant({
            roomJoin: true,
            room: roomName,
            canUpdateOwnMetadata: true,
            
        });
        
        return token.toJwt();
    }

    async createRoom(roomId: string, metadata: string) {
        return this.client.createRoom({
            name: roomId,
            metadata: metadata,
            emptyTimeout: 300,
            maxParticipants: 20,
        });
    }

    async deleteRoom(name: string) {
        const rooms = await this.getRoomList()
        const roomExists = rooms.some(r => r.name === name);
        if (roomExists) {
            console.log('delete room')
            await this.client.deleteRoom(name);

            return name
        } else {
            console.log('room not found')
            return name
        }
    }



}
