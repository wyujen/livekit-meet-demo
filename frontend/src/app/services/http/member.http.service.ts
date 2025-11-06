import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { resParsePipe } from './http-share-function';
import { environment } from '../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class MemberHttpService {

  constructor(
    private _http: HttpClient
  ) { }

  kickMember(roomId: string, kickId: string, operatorId: string) {
    return this._http.delete(`${environment.apiUrl}/member/room/${roomId}/participant/${kickId}`, {
      params: { operatorId },
    }).pipe(resParsePipe());
  }
}
