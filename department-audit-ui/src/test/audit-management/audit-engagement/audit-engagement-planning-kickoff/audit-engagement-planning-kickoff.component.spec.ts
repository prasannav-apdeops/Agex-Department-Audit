import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditEngagementPlanningKickoffComponent } from './audit-engagement-planning-kickoff.component';

describe('AuditEngagementPlanningKickoffComponent', () => {
  let component: AuditEngagementPlanningKickoffComponent;
  let fixture: ComponentFixture<AuditEngagementPlanningKickoffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditEngagementPlanningKickoffComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditEngagementPlanningKickoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
