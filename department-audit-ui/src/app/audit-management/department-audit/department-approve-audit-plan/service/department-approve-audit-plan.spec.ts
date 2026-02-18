import { TestBed } from '@angular/core/testing';

import { DepartmentApproveAuditPlanService } from './department-approve-audit-plan.service';

describe('DepartmentApproveAuditPlanService', () => {
  let service: DepartmentApproveAuditPlanService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DepartmentApproveAuditPlanService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
