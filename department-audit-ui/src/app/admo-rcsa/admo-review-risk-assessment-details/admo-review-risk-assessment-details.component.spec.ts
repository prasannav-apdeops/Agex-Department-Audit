import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoReviewRiskAssessmentDetailsComponent } from './admo-review-risk-assessment-details.component';

describe('AdmoReviewRiskAssessmentDetailsComponent', () => {
  let component: AdmoReviewRiskAssessmentDetailsComponent;
  let fixture: ComponentFixture<AdmoReviewRiskAssessmentDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoReviewRiskAssessmentDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoReviewRiskAssessmentDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
