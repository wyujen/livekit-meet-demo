import { BadRequestException, Body, Controller, Delete, Get, Param, Post, Query, Res } from '@nestjs/common';
import { RoomService } from './room.service';
import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid'
import { ApiTags } from '@nestjs/swagger';
import { DataGateway, SocketSendEvent } from 'src/socket/data.gateway.socket';


@ApiTags('room')
@Controller('room')
export class RoomController {
    constructor(
        private readonly roomService: RoomService,
        private readonly dataGateway: DataGateway,
    ) { }

    @Get('list')
    async list() {
        const rooms = await this.roomService.getRoomList();
        
        this.dataGateway.sendAll(SocketSendEvent.AllRoom, rooms)
        return rooms;
    }

    @Get('token')
    async getToken(
        @Query('roomId') roomId: string,
        @Query('userName') userName: string,
        @Query('userId') userId: string,
        @Query('language') language: string,
    ): Promise<{ token: string }> {
    
        if (!roomId) {
            throw new BadRequestException('roomName and participantName are required');
        }

        const token = await this.roomService.getToken(
            roomId, 
            userName,
            userId,
            language
        );
        return { token };
    }

    @Post('create')
    async createRoom(@Body() body: { name: string }) {
        const uuidRoomName = uuidv4();
        const metadata = JSON.stringify({ displayName: body.name });

        const room = await this.roomService.createRoom(uuidRoomName, metadata);
        this.dataGateway.sendAll(SocketSendEvent.AddRoom, [room])
        return room
    }


    @Delete(':name')
    async deleteRoom(@Param('name') name: string) {
        const result = await this.roomService.deleteRoom(name);
        this.dataGateway.sendAll(SocketSendEvent.RemoveRoom, [result])
        return { id: name }
    }
}
