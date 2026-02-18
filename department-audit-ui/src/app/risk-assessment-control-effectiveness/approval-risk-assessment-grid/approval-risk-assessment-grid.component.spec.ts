import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ApprovalRiskAssessmentGridComponent } from './approval-risk-assessment-grid.component';

describe('ApprovalRiskAssessmentGridComponent', () => {
  let component: ApprovalRiskAssessmentGridComponent;
  let fixture: ComponentFixture<ApprovalRiskAssessmentGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ApprovalRiskAssessmentGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ApprovalRiskAssessmentGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
