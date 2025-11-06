
import { computed, effect, Injectable, NgZone, signal } from '@angular/core';
import { RemoteParticipant, Room, RoomEvent } from 'livekit-client';
import { MemberHttpService } from '../http/member.http.service';
import { RoomSignalService } from '../room.signal.service';
import { UserSettingService } from '../user.setting.service';

@Injectable({
  providedIn: 'root'
})
export class MemberTrackSDKService {

  private _memberMapWS = signal<Map<string, RemoteParticipant>>(new Map());

  memberListSignal = signal<RemoteParticipant[]>([]);

  constructor(
    private _zone: NgZone,
    private _memberHS: MemberHttpService,
    private _userSetS:UserSettingService
  ) { }

  init(room: Room) {
    this.resetViewMember()
    this.getBeforeMember(room)
    this.memberEventListeners(room)
  }

  resetViewMember() {
    this._memberMapWS.set(new Map());
    this.memberListSignal.set([]);
  }

  setViewMember(memberMap: Map<string, RemoteParticipant>) {
    this._memberMapWS.set(memberMap);
    this.memberListSignal.set(Array.from(memberMap.values()));
  }

  addViewMember(member: RemoteParticipant) {
    this._memberMapWS.update((map) => {
      map.set(member.identity, member);
      this.memberListSignal.set(Array.from(map.values()));
      return map;
    })
  }

  removeViewMember(member: RemoteParticipant) {
    this._memberMapWS.update((map) => {
      map.delete(member.identity);
      this.memberListSignal.set(Array.from(map.values()));
      return map;
    })
  }

  memberEventListeners(room: Room) {

    room.on(RoomEvent.ParticipantConnected, (participant: RemoteParticipant) => {
      this.addViewMember(participant)
    });

    room.on(RoomEvent.ParticipantDisconnected, (participant: RemoteParticipant) => {
      this.removeViewMember(participant)
    });

  }

  getBeforeMember(room: Room) {
    room.remoteParticipants.forEach((participant) => {
      this.addViewMember(participant)
    });
  }

  kickMember(kickId: string) {
    const roomId = this._userSetS.userStateSignal().roomId
    const operatorId = 'system'

    this._memberHS.kickMember(roomId, kickId, operatorId).subscribe((res)=>{
      console.log('kick Member',res)
    })
  }

  getMemberDisplayName(id:string){
    return this._memberMapWS().get(id)?.name
  }




}


