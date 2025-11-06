import { AfterViewInit, Component, ElementRef, input, OnDestroy, viewChild } from '@angular/core';
import { LocalAudioTrack, RemoteAudioTrack } from 'livekit-client';

@Component({
  selector: 'app-audio',
  standalone: true,
  imports: [],
  templateUrl: './audio.component.html',
  styleUrl: './audio.component.scss'
})
export class AudioComponent implements AfterViewInit, OnDestroy {
  audioElement = viewChild<ElementRef<HTMLAudioElement>>('audioElement');

  track = input.required<LocalAudioTrack | RemoteAudioTrack>();

  ngAfterViewInit() {
    if (this.audioElement()) {
      this.track().attach(this.audioElement()!.nativeElement);
    }
  }

  ngOnDestroy() {
    this.track().detach();
  }
}
