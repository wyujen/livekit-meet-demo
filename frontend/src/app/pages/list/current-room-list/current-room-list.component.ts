import { Component, effect, Inject, OnDestroy, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { RoomHttpService } from '../../../services/http/room.http.service';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { interval, Subscription } from 'rxjs';
import { PrejoinSettingsComponent } from '../../form/prejoin-settings/prejoin-settings.component';
import { CreateRoomComponent } from '../../form/create-room/create-room.component';
import { UserSettingService } from '../../../services/user.setting.service';
import { RoomSignalService } from '../../../services/room.signal.service';

interface IPageState {
  drawerType: 'DEFAULT' | 'CREATE_ROOM' | 'PREJOIN_SETTINGS'
}

@Component({
  selector: 'app-current-room-list',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    CommonModule,

    PrejoinSettingsComponent,
    CreateRoomComponent

  ],
  templateUrl: './current-room-list.component.html',
  styleUrl: './current-room-list.component.scss'
})
export class CurrentRoomListComponent implements OnInit, OnDestroy {

  pageState: IPageState = {
    drawerType: 'DEFAULT'
  }

  private refreshSub!: Subscription;
  roomList = signal<any[]>([]);

  constructor(
    public roomHS: RoomHttpService,
    public userSetS: UserSettingService,
    public roomSS: RoomSignalService,
  ) {
    // effect(() => {
    //   const roomList = this.roomSS.roomListSignal()
    //   console.log('roomList in list', roomList)
    // })
  }

  ngOnInit(): void {
    // this.setRoomList()
  }

  setDrawerType(type: IPageState['drawerType']) {
    this.pageState.drawerType = type
  }

  deleteRoom(id: string) {
    this.roomSS.deleteRoom(id)
    this.setDrawerType('DEFAULT')
  }

  openPrejoin(room: any) {
    this.setDrawerType('PREJOIN_SETTINGS')
    this.roomSS.setSingleRoom(room)
    this.userSetS.setUserState({ roomId: room.name })
  }

  ngOnDestroy(): void {
    this.refreshSub?.unsubscribe();
  }


  // test 用
  createRoom(name: string) {
    this.roomSS.createRoom(name)
  }

}
