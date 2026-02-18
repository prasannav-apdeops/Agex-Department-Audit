import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoApprovalRiskSummaryComponent } from './admo-approval-risk-summary.component';

describe('AdmoApprovalRiskSummaryComponent', () => {
  let component: AdmoApprovalRiskSummaryComponent;
  let fixture: ComponentFixture<AdmoApprovalRiskSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoApprovalRiskSummaryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoApprovalRiskSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
