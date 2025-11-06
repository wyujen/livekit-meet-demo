import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MemberTrackSDKService } from '../../../services/sdk/member-track.sdk.service';
import { RemoteParticipant } from 'livekit-client';
import { UserSettingService } from '../../../services/user.setting.service';

@Component({
  selector: 'app-member',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './member.component.html',
  styleUrl: './member.component.scss'
})
export class MemberComponent {

  constructor(
    public memberTrackSDKS: MemberTrackSDKService,
    public userSetS: UserSettingService
  ){
  }

  test(){
    console.log('member listttttttttttttt',this.memberTrackSDKS.memberListSignal())
  }

  kick(member:RemoteParticipant){
    console.log('kick member', member.identity)
    if(!member?.identity)return
    this.memberTrackSDKS.kickMember(member.identity)
  }

}
