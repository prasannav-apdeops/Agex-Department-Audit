import { TestBed } from '@angular/core/testing';

import { ReviewRiskAssessmentService } from './review-risk-assessment.service'

describe('ReviewRiskAssessmentService', () => {
  let service: ReviewRiskAssessmentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReviewRiskAssessmentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
