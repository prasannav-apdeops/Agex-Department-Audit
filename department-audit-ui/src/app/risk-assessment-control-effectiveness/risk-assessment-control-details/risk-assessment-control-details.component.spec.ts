import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RiskAssessmentControlDetailsComponent } from './risk-assessment-control-details.component';

describe('RiskAssessmentControlDetailsComponent', () => {
  let component: RiskAssessmentControlDetailsComponent;
  let fixture: ComponentFixture<RiskAssessmentControlDetailsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RiskAssessmentControlDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RiskAssessmentControlDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
