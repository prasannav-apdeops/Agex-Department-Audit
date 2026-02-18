import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentAuditPlanComponent } from './department-audit-plan.component';

describe('DepartmentAuditPlanComponent', () => {
  let component: DepartmentAuditPlanComponent;
  let fixture: ComponentFixture<DepartmentAuditPlanComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DepartmentAuditPlanComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DepartmentAuditPlanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
