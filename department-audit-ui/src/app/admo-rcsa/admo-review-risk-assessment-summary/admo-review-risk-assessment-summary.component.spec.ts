import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoReviewRiskAssessmentSummaryComponent } from './admo-review-risk-assessment-summary.component';

describe('AdmoReviewRiskAssessmentSummaryComponent', () => {
  let component: AdmoReviewRiskAssessmentSummaryComponent;
  let fixture: ComponentFixture<AdmoReviewRiskAssessmentSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoReviewRiskAssessmentSummaryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoReviewRiskAssessmentSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
