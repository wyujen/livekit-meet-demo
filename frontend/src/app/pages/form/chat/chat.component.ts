import { Component } from '@angular/core';
import { TextTrackSDKService } from '../../../services/sdk/text-track.sdk.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AmPmFormatPipe } from '../../../share/pipe';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,

    AmPmFormatPipe
  ],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss'
})
export class ChatComponent {

  message = 'test'

  constructor(
    public textTrackSDKS: TextTrackSDKService,
  ){}

  async sandMessage(){
    if(!this.message || this.message == '') return
    await this.textTrackSDKS.sandMessage(this.message)
    this.message = ''
  }

  test(){
  }

}
