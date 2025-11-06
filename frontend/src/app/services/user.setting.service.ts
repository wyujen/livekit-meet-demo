import { HttpClient } from '@angular/common/http';
import { computed, effect, Injectable, NgZone, signal } from '@angular/core';
import { resParsePipe } from './http/http-share-function';
import { environment } from '../environments/environment';
import { RoomHttpService } from './http/room.http.service';

export const Language = {
  Chinese: 'zh',
  English: 'en'
}
export type languageType = typeof Language[keyof typeof Language]

interface IUserState {
  userId: string
  name: string
  roomId: string

  language: languageType

  isCameraOn: boolean
  isMicOn: boolean
  isScreenShare: boolean

}


@Injectable({
  providedIn: 'root'
})
export class UserSettingService {

  private _userStateSignalWS = signal<IUserState>({
    userId: '',
    name: '',
    roomId: '',

    language:Language.Chinese,

    isCameraOn: false,
    isMicOn: false,
    isScreenShare: false,
  })
  userStateSignal = computed(() => this._userStateSignalWS())



  constructor(
    private roomHS: RoomHttpService,
    private _zone: NgZone
  ) {
    effect(() => {
      const userState = this.userStateSignal()
      console.log('user State in signal', userState)
    })
  }

  setUserState(patch: Partial<IUserState>) {
    this._zone.run(() => {
      this._userStateSignalWS.set({
        ...this._userStateSignalWS(),
        ...patch,
      });
    })
  }

}


