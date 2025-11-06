import { computed, effect, inject, Injectable, Injector, NgZone, runInInjectionContext, signal } from '@angular/core';
import { DisconnectReason, Room, RoomEvent } from 'livekit-client';
import { environment } from '../../environments/environment';
import { firstValueFrom } from 'rxjs';
import { RoomHttpService } from '../http/room.http.service';
import { languageType, UserSettingService } from '../user.setting.service';
import { RemoteTrackSDKService } from './remote-track.sdk.service';
import { MemberTrackSDKService } from './member-track.sdk.service';
import { LocalTrackSDKService } from './local-track.sdk.service';
import { Route, Router } from '@angular/router';
import { TextTrackSDKService } from './text-track.sdk.service';

@Injectable({
  providedIn: 'root'
})
export class RoomSDKService {

  private _room = signal<Room | undefined>(undefined);

  isConnected = computed(() => !!this._room());

  constructor(
    private _zone: NgZone,
    private roomHS: RoomHttpService,
    private userSetS: UserSettingService,
    private router: Router,

    private remoteTrackS: RemoteTrackSDKService,
    private memberTrackS: MemberTrackSDKService,
    private localTrackS: LocalTrackSDKService,
    private textTrackS: TextTrackSDKService

  ) {
  }

  get room() {
    return this._room();
  }

  async joinRoom(): Promise<Room> {
    const room = this.resetRoom()

    const connectRoom = this.connectRoom(room)

    this._room.set(await connectRoom)
    await this.localTrackS.initLocalEquipment(await connectRoom)

    this.roomEventListeners(await connectRoom)
    this.remoteTrackS.init(await connectRoom)
    this.memberTrackS.init(await connectRoom)
    this.textTrackS.init(await connectRoom)

    return room
  }


  resetRoom() {
    const room = new Room()
    this._room.set(room)
    return room
  }




  async connectRoom(room: Room) {

    const { data } = await firstValueFrom(
      this.roomHS.getRoomToken(
        this.userSetS.userStateSignal().roomId,
        this.userSetS.userStateSignal().name,
        this.userSetS.userStateSignal().userId,
        this.userSetS.userStateSignal().language
      )
    );

    await room.connect(environment.livekitHost, data.token);

    return room
  }

  async setOwnLanguage(language: languageType) {

    const room = this._room()
    if (!room) return
    const prevAttrs = room.localParticipant.attributes;
    await room.localParticipant.setAttributes({
      ...prevAttrs,              
      'userLanguage': language        
    });
    this.userSetS.setUserState({ language })
  }

  roomEventListeners(room: Room) {
    room.on(RoomEvent.Disconnected, (reason?: DisconnectReason) => {
      this.leaveRoom(room)
      this.router.navigate(['/room/list']);
    });
  }


  async leaveRoom(room: Room | undefined) {
    if (!room) {
      console.error('No room to leave');
      this.resetRoom()
      this.userSetS.setUserState({ roomId: '' })
      return;
    }
    this.userSetS.setUserState({ roomId: '' })


    this.remoteTrackS.resetRemoteTrack()
    this.memberTrackS.resetViewMember()
    this.textTrackS.resetTextTrack()
    this.resetRoom()
    await room.disconnect()
  }



}


