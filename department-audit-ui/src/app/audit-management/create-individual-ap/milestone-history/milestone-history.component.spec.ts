import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MilestoneHistoryComponent } from './milestone-history.component';

describe('MilestoneHistoryComponent', () => {
  let component: MilestoneHistoryComponent;
  let fixture: ComponentFixture<MilestoneHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MilestoneHistoryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MilestoneHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
