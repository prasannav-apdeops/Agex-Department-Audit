import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { PerformPeriodicRiskAssessmentGridComponent } from './perform-periodic-risk-assessment-grid.component';

describe('PerformPeriodicRiskAssessmentGridComponent', () => {
  let component: PerformPeriodicRiskAssessmentGridComponent;
  let fixture: ComponentFixture<PerformPeriodicRiskAssessmentGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ PerformPeriodicRiskAssessmentGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PerformPeriodicRiskAssessmentGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
