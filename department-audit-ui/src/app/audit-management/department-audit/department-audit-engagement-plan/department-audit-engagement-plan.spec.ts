import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentAuditEngagementPlanComponent } from './department-audit-engagement-plan.component';

describe('DepartmentAuditEngagementPlanComponent', () => {
  let component: DepartmentAuditEngagementPlanComponent;
  let fixture: ComponentFixture<DepartmentAuditEngagementPlanComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DepartmentAuditEngagementPlanComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DepartmentAuditEngagementPlanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
