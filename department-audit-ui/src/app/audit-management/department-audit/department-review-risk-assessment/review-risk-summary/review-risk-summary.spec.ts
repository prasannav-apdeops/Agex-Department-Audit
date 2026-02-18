import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReviewRiskSummaryComponent } from './review-risk-summary.component';

describe('ReviewRiskSummaryComponent', () => {
  let component: ReviewRiskSummaryComponent;
  let fixture: ComponentFixture<ReviewRiskSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReviewRiskSummaryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReviewRiskSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
