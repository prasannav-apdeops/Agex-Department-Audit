import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApproveRiskSummaryComponent } from './approve-risk-summary.component';

describe('ApproveRiskSummaryComponent', () => {
  let component: ApproveRiskSummaryComponent;
  let fixture: ComponentFixture<ApproveRiskSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApproveRiskSummaryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApproveRiskSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
