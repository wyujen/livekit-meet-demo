import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'room/list',
        loadComponent: () =>
            import('./pages/list/current-room-list/current-room-list.component').then(m => m.CurrentRoomListComponent),
    },
    {
        path: 'room/list/history',
        loadComponent: () =>
            import('./pages/list/history-room-list/history-room-list.component').then(m => m.HistoryRoomListComponent),
    },
    {
        path: 'room/detail',
        loadComponent: () =>
            import('./pages/detail/room-detail/room-detail.component').then(m => m.RoomDetailComponent),
    },
    {
        path: '',
        redirectTo: 'room/list',
        pathMatch: 'full',
    },
];
