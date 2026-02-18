import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditEngagementPlanningLorComponent } from './audit-engagement-planning-lor.component';

describe('AuditEngagementPlanningLorComponent', () => {
  let component: AuditEngagementPlanningLorComponent;
  let fixture: ComponentFixture<AuditEngagementPlanningLorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditEngagementPlanningLorComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditEngagementPlanningLorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
