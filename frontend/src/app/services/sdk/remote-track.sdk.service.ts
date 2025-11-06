import { computed, effect, Injectable, NgZone, signal } from '@angular/core';
import { RemoteParticipant, RemoteTrackPublication, Room, RoomEvent, TrackPublication } from 'livekit-client';
import { MemberTrackSDKService } from './member-track.sdk.service';

export interface ITrackInfo {

  trackPublication: RemoteTrackPublication;
  participant: RemoteParticipant;
};

@Injectable({
  providedIn: 'root'
})
export class RemoteTrackSDKService {

  private _videoTrackMapWS = signal<Map<string, ITrackInfo>>(new Map());
  private _audioTrackMapWS = signal<Map<string, ITrackInfo>>(new Map());
  // private _mediaTrackMapWS = signal<Map<string, ITrackInfo>>(new Map());

  videoTrackListSignal = signal<ITrackInfo[]>([]);
  audioTrackListSignal = signal<ITrackInfo[]>([]);
  // mediaTrackListSignal = signal<any[]>([]);

  constructor(
    private _zone: NgZone,

  ) {

  }

  init(room: Room) {
    this.resetRemoteTrack()
    this.getBeforeTrack(room)

    this.trackEventListeners(room)
    return room
  }

  resetRemoteTrack() {
    this._videoTrackMapWS.set(new Map());
    this._audioTrackMapWS.set(new Map());

    this.videoTrackListSignal.set([]);
    this.audioTrackListSignal.set([]);
  }


  private trackEventListeners(room: Room) {

    // 有 track 加入時
    room.on(RoomEvent.TrackSubscribed,
      (_track, publication, participant) => {
        this.addTrack({
          trackPublication: publication,
          participant: participant,
        })
      });

    // 有 track 離開時
    room.on(RoomEvent.TrackUnsubscribed, (_track, publication, participant) => {
      this.removeTrack(publication);
    });

  }

  private getBeforeTrack(room: Room) {


    const participantList = Array.from(room.remoteParticipants.values())

    for (const participant of participantList) {
      const publicationList = Array.from(participant.trackPublications.values())
      for (const publication of publicationList) {
        const track = publication.track
        if (track && !publication.isMuted) {
          this.addTrack({
            trackPublication: publication,
            participant: participant,
          })
        }
      }
    }
  }

  private addTrack(trackInfo: ITrackInfo) {
    const strategy: Map<string, Function> = new Map();

    strategy.set('video', (trackInfo: ITrackInfo) => {
      this._videoTrackMapWS.update((map) => {
        map.set(trackInfo.trackPublication.trackSid, trackInfo);
        this.videoTrackListSignal.set(
          Array.from(map.values())
        )
        return map;
      });
    });

    strategy.set('audio', (trackInfo: ITrackInfo) => {
      this._audioTrackMapWS.update((map) => {
        map.set(trackInfo.trackPublication.trackSid, trackInfo);
        this.audioTrackListSignal.set(
          Array.from(map.values())
        )
        return map;
      });
    });

    if (!trackInfo?.trackPublication?.kind) {
      console.error('trackInfo?.trackPublication?.kind is undefined')
      return
    }

    const mediaType = trackInfo.trackPublication.kind

    if (!strategy.has(mediaType)) {
      console.error('no sttttttttttttttttttrategy found  mediaType : ', mediaType)
      return
    }
    (<Function>strategy.get(mediaType))(trackInfo);



  }

  private removeTrack(publication: RemoteTrackPublication) {
    const strategy: Map<string, Function> = new Map();
    strategy.set('video', (publication: RemoteTrackPublication) => {
      this._videoTrackMapWS.update((map) => {
        map.delete(publication.trackSid);
        this.videoTrackListSignal.set(
          Array.from(map.values())
        )
        return map;
      });
    });
    strategy.set('audio', (publication: RemoteTrackPublication) => {
      this._audioTrackMapWS.update((map) => {
        map.delete(publication.trackSid);
        this.audioTrackListSignal.set(
          Array.from(map.values())
        )
        return map;
      });
    })

    if (!publication?.kind) {
      console.error('publication.kind is undefined')
      return
    }

    const mediaType = publication.kind

    if (!strategy.has(mediaType)) {
      console.error('no sttttttttttttttttttrategy found  mediaType : ', mediaType)
      return
    }
    (<Function>strategy.get(mediaType))(publication);


  }

}


