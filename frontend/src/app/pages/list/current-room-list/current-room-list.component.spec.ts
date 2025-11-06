import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CurrentRoomListComponent } from './current-room-list.component';

describe('CurrentRoomListComponent', () => {
  let component: CurrentRoomListComponent;
  let fixture: ComponentFixture<CurrentRoomListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CurrentRoomListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CurrentRoomListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
