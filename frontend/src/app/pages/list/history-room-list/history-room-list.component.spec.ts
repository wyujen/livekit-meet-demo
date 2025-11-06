import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HistoryRoomListComponent } from './history-room-list.component';

describe('HistoryRoomListComponent', () => {
  let component: HistoryRoomListComponent;
  let fixture: ComponentFixture<HistoryRoomListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HistoryRoomListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HistoryRoomListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
