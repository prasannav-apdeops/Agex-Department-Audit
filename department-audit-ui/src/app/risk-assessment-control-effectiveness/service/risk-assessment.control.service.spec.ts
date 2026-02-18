import { TestBed } from '@angular/core/testing';

import { RiskAssessmentControlService } from './risk-assessment.control.service';

describe('RiskAssessmentService', () => {
  let service: RiskAssessmentControlService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RiskAssessmentControlService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
