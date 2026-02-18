import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoIAManagerReviewComponent } from './admo-iamanager-review.component';

describe('AdmoIAManagerReviewComponent', () => {
  let component: AdmoIAManagerReviewComponent;
  let fixture: ComponentFixture<AdmoIAManagerReviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoIAManagerReviewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoIAManagerReviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
