import { ComponentFixture, TestBed } from '@angular/core/testing';

import { createAuditPlanComponent } from './create-audit-plan.component';

describe('createAuditPlanComponent', () => {
  let component: createAuditPlanComponent;
  let fixture: ComponentFixture<createAuditPlanComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ createAuditPlanComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(createAuditPlanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
