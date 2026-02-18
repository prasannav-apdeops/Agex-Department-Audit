import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManDayPanelComponent } from './man-day-panel.component';

describe('ManDayPanelComponent', () => {
  let component: ManDayPanelComponent;
  let fixture: ComponentFixture<ManDayPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManDayPanelComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManDayPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
