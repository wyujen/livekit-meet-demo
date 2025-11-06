import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ReportComponent } from '../../form/report/report.component';

interface IPageState {
  drawerType: 'DEFAULT' | 'REPORT' 
}

@Component({
  selector: 'app-history-room-list',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    CommonModule,

    ReportComponent
  ],
  templateUrl: './history-room-list.component.html',
  styleUrl: './history-room-list.component.scss'
})
export class HistoryRoomListComponent {

  pageState: IPageState = {
    drawerType: 'DEFAULT'
  }

  setDrawerType(type: IPageState['drawerType']){
    this.pageState.drawerType = type
  }

}
