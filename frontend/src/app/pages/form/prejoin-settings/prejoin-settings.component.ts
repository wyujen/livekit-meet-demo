import { Component, OnInit } from '@angular/core';
import { Language, UserSettingService } from '../../../services/user.setting.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RoomSignalService } from '../../../services/room.signal.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-prejoin-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './prejoin-settings.component.html',
  styleUrl: './prejoin-settings.component.scss'
})
export class PrejoinSettingsComponent implements OnInit {
  userName = 'user'
  isCameraOn = false
  isMicOn = false

  isOpenSetting = false

  language = Language.Chinese


  constructor(
    public userSetS: UserSettingService,
    public roomSS: RoomSignalService,
    private router: Router
  ) { }
  ngOnInit(): void {
    this.isMicOn == this.userSetS.userStateSignal().isMicOn
    this.isCameraOn == this.userSetS.userStateSignal().isCameraOn
    this.language = this.userSetS.userStateSignal().language
  }

  join() {
    if (this.userName.length < 0) return
    this.userSetS.setUserState({
      name: this.userName,
      isCameraOn: this.isCameraOn,
      isMicOn: this.isMicOn,
      language: this.language
    })
    this.router.navigate(['/room/detail'])
  }

  setMic(isOn: boolean) {
    this.isMicOn = isOn
  }

  setCamera(isOn: boolean) {
    this.isCameraOn = isOn
  }

  setSettingForm(){
    if(this.isOpenSetting){
      this.isOpenSetting = false
    }else{
      this.isOpenSetting = true
    }
  }

}
