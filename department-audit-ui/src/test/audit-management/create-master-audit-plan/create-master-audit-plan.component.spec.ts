import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateMasterAuditPlanComponent } from './create-master-audit-plan.component';

describe('CreateMasterAuditPlanComponent', () => {
  let component: CreateMasterAuditPlanComponent;
  let fixture: ComponentFixture<CreateMasterAuditPlanComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateMasterAuditPlanComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateMasterAuditPlanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
