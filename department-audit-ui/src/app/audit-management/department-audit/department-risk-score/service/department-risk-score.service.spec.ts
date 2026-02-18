import { TestBed } from '@angular/core/testing';

import { DepartmentRiskScoreService } from './department-risk-score.service'

describe('DepartmentRiskScoreService', () => {
  let service: DepartmentRiskScoreService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DepartmentRiskScoreService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
