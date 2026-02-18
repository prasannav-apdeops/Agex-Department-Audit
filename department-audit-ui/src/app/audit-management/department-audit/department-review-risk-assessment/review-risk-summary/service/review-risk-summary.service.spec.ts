import { TestBed } from '@angular/core/testing';

import { ReviewRiskSummaryService } from './review-risk-summary.service'

describe('ReviewRiskSummaryService', () => {
  let service: ReviewRiskSummaryService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReviewRiskSummaryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
