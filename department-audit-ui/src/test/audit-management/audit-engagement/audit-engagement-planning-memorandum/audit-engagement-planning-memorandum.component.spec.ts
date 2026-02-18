import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditEngagementPlanningMemorandumComponent } from './audit-engagement-planning-memorandum.component';

describe('AuditEngagementPlanningMemorandumComponent', () => {
  let component: AuditEngagementPlanningMemorandumComponent;
  let fixture: ComponentFixture<AuditEngagementPlanningMemorandumComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditEngagementPlanningMemorandumComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditEngagementPlanningMemorandumComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
