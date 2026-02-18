import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoPerformRiskSummaryComponent } from './admo-perform-risk-summary.component';

describe('AdmoPerformRiskSummaryComponent', () => {
  let component: AdmoPerformRiskSummaryComponent;
  let fixture: ComponentFixture<AdmoPerformRiskSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoPerformRiskSummaryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoPerformRiskSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
