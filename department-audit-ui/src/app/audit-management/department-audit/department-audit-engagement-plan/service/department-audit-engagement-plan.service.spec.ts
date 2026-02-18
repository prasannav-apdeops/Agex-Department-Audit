import { TestBed } from '@angular/core/testing';

import { DepartmentAuditEngagementPlanService } from './department-audit-engagement-plan.service'

describe('DepartmentAuditEngagementPlanService', () => {
  let service: DepartmentAuditEngagementPlanService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DepartmentAuditEngagementPlanService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
