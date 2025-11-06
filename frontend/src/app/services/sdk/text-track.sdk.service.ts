import { computed, effect, Injectable, NgZone, signal } from '@angular/core';
import { Room, TextStreamHandler, TextStreamReader } from 'livekit-client';
import { RoomSDKService } from './room.sdk.service';
import { MemberTrackSDKService } from './member-track.sdk.service';
import { UserSettingService } from '../user.setting.service';

export interface IChatTrack {
  text: string,

  senderId: string,
  senderName: string,
  metadata: any,
}

export interface IAgentTrack {
  translated: any,

  senderId: string,
  senderName: string,
  metadata: any,

}

// export interface IScreenText {
//   text: string,
//   senderId: string,
//   senderName: string,
//   size: number,
//   updateTime: number
// }

@Injectable({
  providedIn: 'root'
})
export class TextTrackSDKService {

  private _room = signal<Room | undefined>(undefined);

  chatTrackListSignal = signal<IChatTrack[]>([]);
  agentTrackListSignal = signal<IAgentTrack[]>([]);

  screenTextListSignal = signal<string>('')

  // screenTextConfig = {
  //   row: 4,
  //   textLimit: {
  //     'en': 40,
  //     'zh-tw': 15
  //   },
  //   screenKeepTimeSecond: 5,
  //   senderKeepTimeSecond: 2
  // }

  constructor(
    private _zone: NgZone,
    private _memberSDKS: MemberTrackSDKService,

    private _userSetS: UserSettingService,
  ) { }

  resetTextTrack() {
    this.chatTrackListSignal.set([])
    this.agentTrackListSignal.set([])
    this.screenTextListSignal.set('')
  }

  init(room: Room) {
    this.resetTextTrack()
    this._room.set(room)
    this.textTrackListeners(room)
  }

  // member chat

  textTrackListeners(room: Room) {
    room.registerTextStreamHandler('chat', async (reader, participantInfo) => {
      const text = await reader.readAll();
      const metadata = this.getProtectedInfo(reader)

      this.addChatTrack(text, participantInfo.identity, metadata)
      console.log('textttttt', metadata)
      // console.log('participantInfotttttt', participantInfo)
    });

    room.registerTextStreamHandler('lk.transcription', async (reader, participantInfo) => {
      const text = await reader.readAll();
      const metadata = this.getProtectedInfo(reader)

      console.log('1. textttttt', text)
      console.log('2. participantInfotttttt', participantInfo)
      console.log('3. metadatattttttt', metadata)
      // this.addAgentTrack(text, participantInfo.identity, reader)
      console.log('4. lk.transcription_final',metadata.attributes['lk.transcription_final'] , typeof(metadata.attributes['lk.transcription_final']))
      const agentTextInfo = {
          text,
          participantInfo,
          metadata,
        }
        this.handleAgenTrack(agentTextInfo)
      // if (metadata.attributes['lk.transcription_final'] === 'true') {
        
      // }

    });
  }

  addChatTrack(
    text: string,
    senderId: string,
    metadata: any = null,
    isSelf: boolean = false
  ) {
    let senderName = ''
    if (isSelf) {
      senderName = this._userSetS.userStateSignal().name + ' (You)'
    } else {
      senderName = this._memberSDKS.getMemberDisplayName(senderId) ?? 'unknown'
    }

    this._zone.run(() => {
      this.chatTrackListSignal.update((list) => {
        list.push({
          text,
          metadata,
          senderId,
          senderName: senderName
        })
        return list
      })
    })
  }

  async sandMessage(text: string) {
    const room = this._room();
    if (!room) {
      console.warn('room is undefined')
      return
    }
    await room.localParticipant.sendText(text, {
      topic: 'chat',
    });
    const metadata = {
      timestamp: Date.now(),
    }
    this.addChatTrack(text, '', metadata, true)
  }


  // agent chat

  handleAgenTrack(agentTextInfo: any) {
    const strategy: Map<string, Function> = new Map();
    strategy.set('ASR', (agentTextInfo: any) => {
      this.screenTextListSignal.set(agentTextInfo.text)
    });
    strategy.set('TRL', (agentTextInfo: any) => {
      const translated = JSON.parse(agentTextInfo.text)

      const textInfo = {
        translated : translated.translated_texts,

        senderId: translated.participand_identity,
        senderName: translated.participant_name,
        metadata: {
          timestamp: translated.timestamp
        },
      }

      this.agentTrackListSignal.update((list) => {
        list.push(textInfo)
        return list
      })
      console.log('agggentttttt',this.agentTrackListSignal())

    });


    if (!agentTextInfo) {
      console.error('publication is undefined')
      return
    }

    let type = ''
    if (agentTextInfo.participantInfo.identity !== 'agent-transcriber') {
      type = 'ASR'
    } else {
      type = 'TRL'
    }

    (<Function>strategy.get(type))(agentTextInfo);
  }


  addAgentTrack(
    text: string,
    senderId: string,
    metadata: any = null,
  ) {

    let originalName = ''
    if (senderId === this._userSetS.userStateSignal().userId) {
      originalName = (this._userSetS.userStateSignal().name) + ' (AI)'
    } else {
      originalName = (this._memberSDKS.getMemberDisplayName(senderId) ?? 'unknown') + ' (AI)'
    }

    this._zone.run(() => {
      this.chatTrackListSignal.update((list) => {
        list.push({
          text,
          metadata,
          senderId,
          senderName: originalName
        })
        return list
      })
    })
  }



  getProtectedInfo(reader: any): any {
    if (reader && reader._info) {
      return reader._info;
    }
  }
}



