import { TestBed } from '@angular/core/testing';

import { ApproveRiskAssessmentService } from './approve-risk-assessment.service'

describe('ApproveRiskAssessmentService', () => {
  let service: ApproveRiskAssessmentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ApproveRiskAssessmentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
