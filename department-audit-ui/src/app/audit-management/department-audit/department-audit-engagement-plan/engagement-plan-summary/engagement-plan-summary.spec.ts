import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EngagementPlanSummaryComponent } from './engagement-plan-summary.component';

describe('EngagementPlanSummaryComponent', () => {
  let component: EngagementPlanSummaryComponent;
  let fixture: ComponentFixture<EngagementPlanSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EngagementPlanSummaryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EngagementPlanSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
