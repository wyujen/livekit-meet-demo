import { Component, computed } from '@angular/core';
import { TextTrackSDKService } from '../../../services/sdk/text-track.sdk.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AmPmFormatPipe } from '../../../share/pipe';
import { UserSettingService } from '../../../services/user.setting.service';

@Component({
  selector: 'app-translate',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,

    AmPmFormatPipe
  ],
  templateUrl: './translate.component.html',
  styleUrl: './translate.component.scss'
})
export class TranslateComponent {

  userLanguage = computed(() => {
    const language = this.userSetS.userStateSignal().language
    if(language == 'zh') return 'zh-TW'
    return language
  })

  constructor(
    public textTrackSDKS: TextTrackSDKService,
    public userSetS: UserSettingService
  ){}



  test(){
  }

}
