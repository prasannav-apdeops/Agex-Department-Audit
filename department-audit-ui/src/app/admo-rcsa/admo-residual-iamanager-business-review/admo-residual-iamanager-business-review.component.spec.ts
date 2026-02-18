import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoResidualIAManagerBusinessReviewComponent } from './admo-residual-iamanager-business-review.component';

describe('AdmoResidualIAManagerBusinessReviewComponent', () => {
  let component: AdmoResidualIAManagerBusinessReviewComponent;
  let fixture: ComponentFixture<AdmoResidualIAManagerBusinessReviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoResidualIAManagerBusinessReviewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoResidualIAManagerBusinessReviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
