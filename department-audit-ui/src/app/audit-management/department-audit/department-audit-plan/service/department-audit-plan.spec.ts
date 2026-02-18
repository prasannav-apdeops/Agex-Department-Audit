import { TestBed } from '@angular/core/testing';

import { DepartmentAuditPlanService } from './department-audit-plan.service'

describe('DepartmentAuditPlanService', () => {
  let service: DepartmentAuditPlanService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DepartmentAuditPlanService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
