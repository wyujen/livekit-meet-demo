import { CommonModule } from '@angular/common';
import { Component, computed, effect, HostListener, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  LocalVideoTrack,
  RemoteParticipant,
  RemoteTrack,
  RemoteTrackPublication,
  Room,
  RoomConnectOptions,
  RoomEvent,
  Track,
} from 'livekit-client';
import { RoomHttpService } from '../../../services/http/room.http.service';
import { environment } from '../../../environments/environment';
import { firstValueFrom } from 'rxjs';
import { VideoComponent } from '../../media/video/video.component';
import { AudioComponent } from '../../media/audio/audio.component';
import { Router } from '@angular/router'
import { Language, UserSettingService } from '../../../services/user.setting.service';
import { RoomSignalService } from '../../../services/room.signal.service';
import { MemberComponent } from '../../form/member/member.component';
import { ChatComponent } from '../../form/chat/chat.component';
import { RoomSDKService } from '../../../services/sdk/room.sdk.service';
import { ITrackInfo, RemoteTrackSDKService } from '../../../services/sdk/remote-track.sdk.service';
import { MemberTrackSDKService } from '../../../services/sdk/member-track.sdk.service';
import { LocalTrackSDKService } from '../../../services/sdk/local-track.sdk.service';
import { TranslateComponent } from '../../form/translate/translate.component';
import { TextTrackSDKService } from '../../../services/sdk/text-track.sdk.service';

interface MyRoomConnectOptions extends RoomConnectOptions {
  name?: string;
}

interface IPageState {
  state: 'LOADING' | 'MEETING'
  cardViewType: 'MANY' | 'ONE'
  oneCardType: 'LOCAL' | 'REMOTE' | 'NAME' | 'CLOSE'
  drawerType: 'DEFAULT' | 'MEMBER' | 'CHAT' | 'TRANSLATE'
  isOpenSetting: boolean,
  isCCOn: boolean
}
type TrackInfo = {
  trackPublication: RemoteTrackPublication;
  participantIdentity: string;
};



@Component({
  selector: 'app-room-detail',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    CommonModule,
    FormsModule,

    VideoComponent,
    AudioComponent,
    MemberComponent,
    ChatComponent,
    TranslateComponent
  ],
  templateUrl: './room-detail.component.html',
  styleUrl: './room-detail.component.scss'
})
export class RoomDetailComponent implements OnInit {
  pageState: IPageState = {
    cardViewType: 'MANY',
    oneCardType: 'CLOSE',
    state: 'LOADING',
    drawerType: 'MEMBER',
    isOpenSetting: false,
    isCCOn: false
  }

  language = Language.Chinese

  room = signal<Room | undefined>(undefined);

  currentUsers = ['陳小明', '王小華', '李小美', '張小強', '林小白', '劉小紅', '蔡小藍', '鄭小綠', '許小黃', '賴小紫', '陳小藍', '王小綠', '李小黃', '張小紫', '林小紅', '劉小白', '蔡小明', '鄭小華', '許小美', '賴小強'];
  userColors: string[] = [];

  videoTrack = computed(() => {
    let maxScreen = 9
    const userState = this.userSetS.userStateSignal()
    if (userState.isScreenShare) {
      maxScreen = maxScreen - 1
    }
    if (userState.isCameraOn) {
      maxScreen = maxScreen - 1
    }
    return this.remoteTrackSDKS.videoTrackListSignal().slice(0, maxScreen)
  })

  noTrackMemberCard = computed(() => {
    if (this.videoTrack.length >= 9) {
      return []
    }

    const userState = this.userSetS.userStateSignal()
    const isUserHaveTrack = userState.isScreenShare || userState.isCameraOn
    let noTrackMeberCount = 9 - (this.videoTrack()?.length ?? 0)

    if (!isUserHaveTrack) {
      noTrackMeberCount -= 1
    }


    const haveTrackIdList = this.videoTrack().map(track => track.participant.identity)
    const memberCardList = (this.memberTrackSDKS.memberListSignal().filter(
      member => !haveTrackIdList.includes(member.identity)) as any
    ).slice(0, noTrackMeberCount)
    if (!isUserHaveTrack) {
      memberCardList.push({
        identity: this.userSetS.userStateSignal().userId,
        name: this.userSetS.userStateSignal().name + ' (You)'
      })
    }
    return memberCardList
  })


  totolCardCount = computed(() => {
    const localCameraCount = this.localTrackSDKS.localCameraTrack() ? 1 : 0
    const localScreenCount = this.localTrackSDKS.localScreenTrack() ? 1 : 0

    const totalCount = localCameraCount + localScreenCount + this.videoTrack().length + this.noTrackMemberCard().length

    return totalCount
  })

  oneTrackCard = signal<any>(undefined)

  constructor(
    public userSetS: UserSettingService,
    public roomSS: RoomSignalService,
    public roomHS: RoomHttpService,

    public roomSDKS: RoomSDKService,
    public remoteTrackSDKS: RemoteTrackSDKService,
    public memberTrackSDKS: MemberTrackSDKService,
    public localTrackSDKS: LocalTrackSDKService,
    public textTrackSDKS: TextTrackSDKService,

    private router: Router
  ) {
    effect(() => {
      console.log('totolCardCountttttttt', this.totolCardCount())
      console.log('noMaberCttttttt', this.noTrackMemberCard())
      console.log('videoTracktttttttt', this.videoTrack())
    })
  }
  ngOnInit(): void {
    if(!this.userSetS.userStateSignal().roomId ){
      this.leaveRoom()
    }
    this.language = this.userSetS.userStateSignal().language
    //顏色
    this.userColors = this.currentUsers.slice(0, 9).map(() => this.getRandomColor())
    
    this.join()
  }
  //隨機深色
  getRandomColor(): string {
    const hue = Math.floor(Math.random() * 360); // 色相：0~360 全色系
    const saturation = Math.floor(Math.random() * 20) + 30; // 飽和度 30–50%，比較柔
    const lightness = Math.floor(Math.random() * 40) + 30; // 亮度 40~70%
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  }


  trackByTrackSid(index: number, item: ITrackInfo): string {
    return item.trackPublication?.trackSid ?? index;
  }
  setDrawerType(type: IPageState['drawerType']) {
    this.pageState.drawerType = type
  }

  toggleChatDrawer() {
    if (this.pageState.drawerType === 'CHAT') {
      this.pageState.drawerType = 'DEFAULT'
    } else {
      this.pageState.drawerType = 'CHAT'
    }
  }

  toggleCardType(
    cardViewType: IPageState['cardViewType'],
    cardType: IPageState['oneCardType'] = 'CLOSE',
    cardInfo: any = undefined
  ) {
    this.pageState.cardViewType = cardViewType
    if (cardViewType === 'MANY') {
      this.oneTrackCard.set(undefined)
      this.pageState.oneCardType = 'CLOSE'
    } else if (cardViewType === 'ONE') {
      this.pageState.oneCardType = cardType
      this.oneTrackCard.set(cardInfo)
    }
  }


  async join() {
    try {
      const room = await this.roomSDKS.joinRoom()
      this.room.set(room);

      this.pageState.state = 'MEETING';

    } catch (error: any) {
      console.warn(
        'There was an error connecting to the room:',
        error?.error?.errorMessage || error?.message || error);
    }
  }


  async toggleCamera() {
    const room = this.room()
    const targetState = !this.userSetS.userStateSignal().isCameraOn
    await this.localTrackSDKS.setLocalCamera(room, targetState)
  }

  async toggleScreenShare() {
    const room = this.room()
    const targetState = !this.userSetS.userStateSignal().isScreenShare
    await this.localTrackSDKS.setLocalScreen(this.room(), targetState)
  }

  async toggleMic() {
    const room = this.room()
    const targetState = !this.userSetS.userStateSignal().isMicOn
    await this.localTrackSDKS.setLocalMic(this.room(), targetState)
  }

  toggleCC() {
    if (this.pageState.isCCOn) {
      this.pageState.isCCOn = false
    } else {
      this.pageState.isCCOn = true
    }
  }

  toggleSettingForm() {
    if (this.pageState.isOpenSetting) {
      this.pageState.isOpenSetting = false
    } else {
      this.pageState.isOpenSetting = true
    }
  }

  async setLanguage() {
    await this.roomSDKS.setOwnLanguage(this.language)
    this.language = this.userSetS.userStateSignal().language
    this.pageState.isOpenSetting = false

  }

  test() {
    console.log('roomcome', this.totolCardCount())
    console.log('roomcome', this.videoTrack())
    console.log('roomcome', this.noTrackMemberCard())
  }

  async leaveRoom() {
    await this.roomSDKS.leaveRoom(this.room())
    this.room.set(undefined);
    this.pageState.state = 'LOADING';
    this.pageState.drawerType = 'DEFAULT'
    this.router.navigate(['/room/list']);
    this.localTrackSDKS.resetLocalTrack()
    // text
  }

  @HostListener('window:beforeunload')
  async ngOnDestroy() {
    await this.leaveRoom();
  }
}

