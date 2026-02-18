import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoResidualReviewDetailsComponent } from './admo-residual-review-details.component';

describe('AdmoResidualReviewDetailsComponent', () => {
  let component: AdmoResidualReviewDetailsComponent;
  let fixture: ComponentFixture<AdmoResidualReviewDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoResidualReviewDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoResidualReviewDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
