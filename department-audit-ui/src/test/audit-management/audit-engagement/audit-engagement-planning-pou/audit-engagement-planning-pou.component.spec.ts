import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditEngagementPlanningPouComponent } from './audit-engagement-planning-pou.component';

describe('AuditEngagementPlanningPouComponent', () => {
  let component: AuditEngagementPlanningPouComponent;
  let fixture: ComponentFixture<AuditEngagementPlanningPouComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditEngagementPlanningPouComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditEngagementPlanningPouComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
