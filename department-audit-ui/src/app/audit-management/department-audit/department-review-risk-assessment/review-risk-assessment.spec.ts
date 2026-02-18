import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReviewRiskAssessmentComponent } from './review-risk-assessment.component';

describe('ReviewRiskAssessmentComponent', () => {
  let component: ReviewRiskAssessmentComponent;
  let fixture: ComponentFixture<ReviewRiskAssessmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReviewRiskAssessmentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReviewRiskAssessmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
