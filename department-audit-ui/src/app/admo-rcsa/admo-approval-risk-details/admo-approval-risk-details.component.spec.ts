import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoApprovalRiskDetailsComponent } from './admo-approval-risk-details.component';

describe('AdmoApprovalRiskDetailsComponent', () => {
  let component: AdmoApprovalRiskDetailsComponent;
  let fixture: ComponentFixture<AdmoApprovalRiskDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoApprovalRiskDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoApprovalRiskDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
