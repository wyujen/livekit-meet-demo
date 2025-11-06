import { HttpClient } from '@angular/common/http';
import { computed, effect, Injectable, NgZone, signal } from '@angular/core';
import { resParsePipe } from './http/http-share-function';
import { environment } from '../environments/environment';
import { RoomHttpService } from './http/room.http.service';


@Injectable({
  providedIn: 'root'
})
export class RoomSignalService {

  private _roomMapSignalWS = signal<Map<string, any>>(new Map());
  roomListSignal = signal<any[]>([]);


  private _singleRoomlWS = signal<any>(undefined)
  singleRoomSignal = computed(() => this._singleRoomlWS())

  constructor(
    private roomHS: RoomHttpService,
    private _zone: NgZone,
  ) {
    effect(() => {
      const roomList = this._singleRoomlWS()
      // console.log('roomList in roomSignal', roomList)
    })
  }



  refreshRoomList() {
    this._zone.run(() => {
      this.roomHS.getRoomList().subscribe(
        (res) => console.log(res)
      )
    })
  }

  createRoom(name: string) {
    this.roomHS.createRoom(name).subscribe((res) => console.log('[createRoom]', res))
  }

  deleteRoom(id: string) {
    this._zone.run(() => {
      this.roomHS.deleteRoom(id).subscribe((res) => console.log('[deleteRoom]', res))
    })
  }

  setSingleRoom(room: any) {
    this._singleRoomlWS.set(room)
  }





  resetRoomViewList() {
    this._roomMapSignalWS.set(new Map())
    this.roomListSignal.set([])
  }

  setRoomToViewList(roomList: any) {
    this.resetRoomViewList()
    this.addManyRoomToViewList(roomList)
  }

  addManyRoomToViewList(roomList: any) {
    roomList.map((room: any) => {
      this.addRoomToViewList(room)
    })
  }

  addRoomToViewList(room: any) {
    if (!room) return
    const formattedRoom = this.formatRoom(room)
    if(!formattedRoom ) return
    
    this._zone.run(() => {
      
      this._roomMapSignalWS.update((map) => {

        map.set(formattedRoom.name, formattedRoom)
        this.roomListSignal.set(
          Array.from(map.values())
        )
        return map
      })
    })
  }

  delManyRoomToViewList(roomIdList: any[]) {
    roomIdList.map((roomId: any) => {
      this.delRoomToViewList(roomId)
    })
  }

  delRoomToViewList(roomId: string) {
    console.log('del room id', roomId)
    this._zone.run(() => {
      this._roomMapSignalWS.update((map) => {
        map.delete(roomId)
        this.roomListSignal.set(
          Array.from(map.values())
        )
        return map
      })
    })
  }

  formatRoom(room: any) {

    if (room.metadata === '') {
      console.warn('[formatRoom] 過濾一筆無名稱房間')
      console.log(room)
      return null
    }
    return {
      room,
      metadata: JSON.parse(room.metadata),
      name: room.name
    }
  }



}


