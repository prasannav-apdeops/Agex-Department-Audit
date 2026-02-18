import { TestBed } from '@angular/core/testing';

import { EngagementPlanSummaryService } from './engagement-plan-summary.service'

describe('EngagementPlanSummaryService', () => {
  let service: EngagementPlanSummaryService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EngagementPlanSummaryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
