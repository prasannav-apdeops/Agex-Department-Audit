import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentApproveAuditPlanComponent } from './department-approve-audit-plan.component';

describe('DepartmentApproveAuditPlanComponent', () => {
  let component: DepartmentApproveAuditPlanComponent;
  let fixture: ComponentFixture<DepartmentApproveAuditPlanComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DepartmentApproveAuditPlanComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DepartmentApproveAuditPlanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
