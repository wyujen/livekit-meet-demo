import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { resParsePipe } from './http-share-function';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RoomHttpService {

  constructor(
    private _http: HttpClient,
  ) { }

  getRoomList() {
    return this._http.get(
      `${environment.apiUrl}/room/list`,
    ).pipe(resParsePipe());
  }
  getRoomToken(
    roomId: string,
    userName: string,
    userId:string,
    language:string
  ) {
    return this._http.get<{ token: string }>(
      `${environment.apiUrl}/room/token`,
      {
        params: { 
          roomId,
          userName,
          userId,
          language
        }
      }
    ).pipe(resParsePipe());
  }
  createRoom(name: string) {
    return this._http.post(
      `${environment.apiUrl}/room/create`,
      {
        name
      }).pipe(resParsePipe());
  }
  deleteRoom(id: string) {
    return this._http.delete(
      `${environment.apiUrl}/room/${id}`
    ).pipe(resParsePipe());
  }

}
