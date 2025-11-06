import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, input, OnDestroy, OnInit, signal, viewChild } from '@angular/core';
import { LocalVideoTrack, RemoteVideoTrack, TrackEvent } from 'livekit-client';

@Component({
  selector: 'app-video',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './video.component.html',
  styleUrl: './video.component.scss'
})
export class VideoComponent implements OnInit, AfterViewInit, OnDestroy {
  videoElement = viewChild<ElementRef<HTMLVideoElement>>('videoElement');

  track = input.required<LocalVideoTrack | RemoteVideoTrack>();
  trackId = input.required<string>();
  photoName = input('');
  // trackName = input.required<string | undefined>();
  local = input(false);

  userColor = signal<string>(this.getRandomColor());

  isMuted = signal(false);
  ngOnInit() {

    const track = this.track();

    if (!this.local() && typeof track?.on === 'function') {
      track.on(TrackEvent.Muted, () => this.isMuted.set(true));
      track.on(TrackEvent.Unmuted, () => this.isMuted.set(false));
    }

  }


  ngAfterViewInit() {
    if (this.videoElement()) {
      this.track().attach(this.videoElement()!.nativeElement);
    }
  }

  ngOnDestroy() {
    this.track().detach();
  }

  getProtectedInfo(reader: any): any {
    if (reader && reader._info) {
      return reader._info;
    }
  }
  getRandomColor(): string {
    const hue = Math.floor(Math.random() * 360); // 色相：0~360 全色系
    const saturation = Math.floor(Math.random() * 20) + 30; // 飽和度 30–50%，比較柔
    const lightness = Math.floor(Math.random() * 40) + 30; // 亮度 40~70%
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  }
}
