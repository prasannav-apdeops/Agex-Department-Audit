import { TestBed } from '@angular/core/testing';

import { DepartmentRiskAssessmentService } from './department-risk-assessment.service'

describe('DepartmentRiskAssessmentService', () => {
  let service: DepartmentRiskAssessmentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DepartmentRiskAssessmentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
