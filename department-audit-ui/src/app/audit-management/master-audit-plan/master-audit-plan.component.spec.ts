import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MasterAuditPlanComponent } from './master-audit-plan.component';

describe('MasterAuditPlanComponent', () => {
  let component: MasterAuditPlanComponent;
  let fixture: ComponentFixture<MasterAuditPlanComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MasterAuditPlanComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MasterAuditPlanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
