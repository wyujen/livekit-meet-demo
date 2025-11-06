import {
    ConnectedSocket,
    MessageBody,
    SubscribeMessage,
    WebSocketGateway,
    WebSocketServer
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

import { v4 as uuidv4 } from 'uuid'

export const SocketSendEvent = {
    AllRoom: 'all_room',
    AddRoom: 'add_room',
    RemoveRoom: 'remove_room'
}

export type SocketSendEventType = typeof SocketSendEvent[keyof typeof SocketSendEvent];


@WebSocketGateway({
    cors: {
        origin: '*',
    },
})
export class DataGateway {

    private clients = new Map<string, string>();

    constructor() {
        console.log('[Gateway] DataGateway is running...');
    }

    @WebSocketServer()
    server: Server;

    @SubscribeMessage('init')
    async handleInit(
        @MessageBody() data: { userId: string },
        @ConnectedSocket() socket: Socket,
    ): Promise<{ loginId: string }> {
        console.log(`init received from user: ${data.userId}`)
        let loginId = data.userId;
        if (data.userId == 'visitors') {
            loginId = uuidv4()
        }
        this.clients.set(socket.id, loginId);
        return { loginId };
    }

    sendAll(event: SocketSendEventType, data: any[], status: 'Completion' | 'Error' = 'Completion') {
        const payload = {
            status,
            message: {
                event,
                data
            }
        };

        this.server.emit('data', payload);
    }
    sendOne(event: SocketSendEventType, data: any[], status: 'Completion' | 'Error' = 'Completion') {
        const payload = {
            status,
            message: {
                event,
                data
            }
        };

        this.server.emit('data', payload);
    }
}
