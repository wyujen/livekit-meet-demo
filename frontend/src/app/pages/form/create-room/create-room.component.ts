import { Component, EventEmitter, Output } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RoomHttpService } from '../../../services/http/room.http.service';
import { RoomSignalService } from '../../../services/room.signal.service';

@Component({
  selector: 'app-create-room',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    CommonModule,
    FormsModule
  ],
  templateUrl: './create-room.component.html',
  styleUrl: './create-room.component.scss'
})
export class CreateRoomComponent {
  @Output() finished = new EventEmitter<void>();

  roomName = 'testRoom'

  constructor(
    public roomHS: RoomHttpService,
    public roomSS: RoomSignalService

  ) { }

  createRoom() {
    if (!this.roomName) return
    this.roomSS.createRoom(this.roomName)
    // 通知父層(current-room-list)完成
    this.finished.emit()
  }

}
