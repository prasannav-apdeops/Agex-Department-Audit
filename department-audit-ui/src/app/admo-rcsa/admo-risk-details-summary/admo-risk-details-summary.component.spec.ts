import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoRiskDetailsSummaryComponent } from './admo-risk-details-summary.component';

describe('AdmoRiskDetailsSummaryComponent', () => {
  let component: AdmoRiskDetailsSummaryComponent;
  let fixture: ComponentFixture<AdmoRiskDetailsSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoRiskDetailsSummaryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoRiskDetailsSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
