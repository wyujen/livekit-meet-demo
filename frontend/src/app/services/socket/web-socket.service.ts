// src/app/core/services/data-socket.service.ts
import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { UserSettingService } from '../user.setting.service';
import { RoomSignalService } from '../room.signal.service';

export const SocketSendEvent = {
  AllRoom: 'all_room',
  AddRoom: 'add_room',
  RemoveRoom: 'remove_room'
}

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  private socket!: Socket;
  private url = environment.apiUrl;



  constructor(
    private _userSetS: UserSettingService,
    private _roomSS: RoomSignalService
  ) {
  }

  connect(userId: string) {
    this.socket = io(this.url, {
      withCredentials: true,
      autoConnect: false,
      transports: ['websocket', 'polling', 'flashsocket'],
      auth: {
        access_token: 'Bearer ' + localStorage.getItem('access_token')
      }
    });
    this.registerSocketEventListeners(userId);
    this.socket.connect();
  }

  private registerSocketEventListeners(userId: string) {
    this.socket.on('connect', () => {
      console.log('Successfully connected to the server.');
      this.subscribeTopics(userId);
      this.init(userId);
    });

    this.socket.on('connect_error', (error) => {
      console.log('Error while trying to connect to the server:', error);
    });

    this.socket.on('disconnect', (reason) => {
      if (reason === 'io server disconnect') {
        console.log('The server has disconnected the client.');
      } else {
        console.log('The client has lost connection to the server.');
      }
    });
  }
  private subscribeTopics(userId: string) {
    this.socket.on('data', (payload: any) => {
      console.log('get emit result fronte sockettt ', payload)
      // if (payload.status === 'Completion') {
      //   console.log('Completion -> ', payload);
        
      //   return;
      // }
      this._dataEventHandle(payload);
      
      // 處理登出作業
      // 
      // if (payload.status === 'Error') {
      //   console.log('Error -> ', payload);
      //   if (payload.payload.error === 'Authentication Error') this._authCS.signOut$();
      //   return;
      // }

      console.log('get emit data', payload)

      
    });
  }
  private init(userId: string) {
    this.socket.emit('init', { userId: userId }, (res: any) => {
      this._userSetS.setUserState({
        userId: res.loginId,
      })

      console.log('init res', res)

      // store 處理
      // Object.entries(res).map(entry => {
      //   const _key = entry[0], _value = entry[1];
      //   this.entityHashMap.set(_key, _value['_currentHash']);
      //   const _payload = Object.values(_value['entities']);
      //   if (_payload.length !== 0) Store.dispatch(new SetMany(_key, _payload));
      // });
    });
  }
  private _dataEventHandle(payload: { message: { event: string, data: any[] } }) {
    const strategy: Map<string, Function> = new Map();
    console.log("_dataEventHandle---> ", payload)

    strategy.set(SocketSendEvent.AllRoom, (dataList: any[]) => {
      this._roomSS.setRoomToViewList(dataList)
    })
    strategy.set(SocketSendEvent.AddRoom, (dataList: any[]) => {
      this._roomSS.addManyRoomToViewList(dataList)
    })
    strategy.set(SocketSendEvent.RemoveRoom, (dataList: any[]) => {
      this._roomSS.delManyRoomToViewList(dataList)
    })

    // strategy.set(CommonFeatureKeys.group, (dataList: any[]) => {
    //   Store.dispatch(new UpsertMany(CommonFeatureKeys.group, dataList));
    // });
    const eventName = payload.message.event;

    if (!strategy.has(eventName)) {
      console.error('no sttttttttttttttttttrategy found in sock  event : ', eventName, 'data : ', payload.message.data);
      return
    }
    (<Function>strategy.get(eventName))(payload.message.data);
  }



}
