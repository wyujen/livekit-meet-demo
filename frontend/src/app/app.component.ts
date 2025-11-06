import { HttpClient } from '@angular/common/http';
import { Component, NgProbeToken } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { WebSocketService } from './services/socket/web-socket.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'frontend';
  constructor(
    private http: HttpClient,
    private webSocketS:WebSocketService
  ) {
    this.webSocketS.connect('visitors');
  }
}
