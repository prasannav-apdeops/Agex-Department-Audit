import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApproveRiskAssessmentComponent } from './approve-risk-assessment.component';

describe('ApproveRiskAssessmentComponent', () => {
  let component: ApproveRiskAssessmentComponent;
  let fixture: ComponentFixture<ApproveRiskAssessmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApproveRiskAssessmentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApproveRiskAssessmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
