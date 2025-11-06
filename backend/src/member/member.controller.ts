import { Controller, Delete, Param } from '@nestjs/common';
import { MemberService } from './member.service';

@Controller('member')
export class MemberController {
    constructor(private readonly memberService: MemberService) { }

    @Delete('room/:room/participant/:identity')
    async kick(
        @Param('room') room: string,
        @Param('identity') identity: string,
        @Param('operatorId') operatorId: string
    ) {
        return await this.memberService.deleteMemberInRoom(room, identity, operatorId);
    }

}
