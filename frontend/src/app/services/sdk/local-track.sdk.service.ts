import { Injectable, NgZone, signal } from '@angular/core';
import { LocalVideoTrack, Room, Track } from 'livekit-client';
import { UserSettingService } from '../user.setting.service';

@Injectable({
  providedIn: 'root'
})
export class LocalTrackSDKService {

  localCameraTrack = signal<LocalVideoTrack | undefined>(undefined);
  localScreenTrack = signal<LocalVideoTrack | undefined>(undefined);

  constructor(
    private _zone: NgZone,
    private userSetS: UserSettingService,

  ) { }



  resetLocalTrack() {
    this.localCameraTrack.set(undefined);
    this.localScreenTrack.set(undefined);
  }

  async initLocalEquipment(room: Room) {
    const state = this.userSetS.userStateSignal();

    await this.setLocalCamera(room, state.isCameraOn);
    await this.setLocalMic(room, state.isMicOn);
    await this.setLocalScreen(room, false)
    return room
  }



  async setLocalCamera(room: Room | undefined, isOn: boolean) {
    if (!room) {
      console.warn('room is undefined')
      return
    }
    const currentState = this.isLocalTrackEnabled(room, 'camera')

    if (currentState === isOn) {
      this.userSetS.setUserState({ isCameraOn: isOn })
      return
    }

    try {
      if (isOn) {
        // 開啟攝影機
        await room.localParticipant.setCameraEnabled(true);
        const cameraTrack = Array.from(room.localParticipant.videoTrackPublications.values())
          .find(pub => pub.videoTrack?.source === Track.Source.Camera)
          ?.videoTrack;
        this.localCameraTrack.set(cameraTrack);
      } else {
        // 關閉攝影機
        await room.localParticipant.setCameraEnabled(false);
        this.localCameraTrack.set(undefined);
      }

      this.userSetS.setUserState({ isCameraOn: isOn })

    } catch (err) {
      console.error('Error enabling camera:', err);
    }
  }



  async setLocalScreen(room: Room | undefined, isOn: boolean) {
    if (!room) {
      console.warn('room is undefined')
      return
    }

    const currentState = this.isLocalTrackEnabled(room, 'screen')
    if (currentState === isOn) {
      this.userSetS.setUserState({ isScreenShare: isOn })
      return
    }

    try {
      if (isOn) {
        // 開始分享
        await room.localParticipant.setScreenShareEnabled(true);
        const screenTrack = Array.from(room!.localParticipant.videoTrackPublications.values())
          .find(pub => pub.videoTrack?.source === Track.Source.ScreenShare)
          ?.videoTrack;
        this.localScreenTrack.set(screenTrack);
        // 監聽結束事件
        screenTrack?.mediaStreamTrack.addEventListener('ended', () => {
          this.localScreenTrack.set(undefined);
          this.userSetS.setUserState({ isScreenShare: false });
        });

      } else {
        // 關閉分享
        await room.localParticipant.setScreenShareEnabled(false);
        this.localScreenTrack.set(undefined);
      }
      this.userSetS.setUserState({ isScreenShare: isOn })
    } catch (err) {
      console.error('Error enabling camera:', err);
    }
  }



  async setLocalMic(room: Room | undefined, isOn: boolean) {
    if (!room) {
      console.warn('room is undefined')
      return
    }

    const currentState = this.isLocalTrackEnabled(room, 'mic')
    if (currentState === isOn) {
      this.userSetS.setUserState({ isMicOn: isOn })
      return
    }

    try {
      if (isOn) {
        // 開啟麥克風
        await room.localParticipant.setMicrophoneEnabled(true);
      } else {
        // 關閉麥克風
        await room.localParticipant.setMicrophoneEnabled(false);
      }
      this.userSetS.setUserState({ isMicOn: isOn })
    } catch (err) {
      console.error('Error enabling camera:', err);
    }
  }

  private isLocalTrackEnabled(
    room: Room,
    kind: 'video' | 'mic' | 'screen' | 'camera'): boolean {
    if (!room.localParticipant) {
      console.warn('room localParticipant undefined')
      return false;
    }

    const publications =
      kind === 'mic'
        ? room.localParticipant.audioTrackPublications
        : room.localParticipant.videoTrackPublications;

    const source =
      kind === 'camera'
        ? Track.Source.Camera
        : kind === 'screen'
          ? Track.Source.ScreenShare
          : Track.Source.Microphone;

    return Array.from(publications.values()).some(
      pub => pub.track?.source === source && pub.track.isMuted === false
    );


  }














}


