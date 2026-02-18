import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoActionTrackerPlansComponent } from './admo-action-tracker-plans.component';

describe('AdmoActionTrackerPlansComponent', () => {
  let component: AdmoActionTrackerPlansComponent;
  let fixture: ComponentFixture<AdmoActionTrackerPlansComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoActionTrackerPlansComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoActionTrackerPlansComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
