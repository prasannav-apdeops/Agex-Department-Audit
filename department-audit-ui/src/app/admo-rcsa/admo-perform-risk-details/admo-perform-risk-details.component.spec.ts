import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoPerformRiskDetailsComponent } from './admo-perform-risk-details.component';

describe('AdmoPerformRiskDetailsComponent', () => {
  let component: AdmoPerformRiskDetailsComponent;
  let fixture: ComponentFixture<AdmoPerformRiskDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoPerformRiskDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoPerformRiskDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
