import { TestBed } from '@angular/core/testing';

import { ApproveRiskSummaryService } from './approve-risk-summary.service'

describe('ApproveRiskSummaryService', () => {
  let service: ApproveRiskSummaryService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ApproveRiskSummaryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
