import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoRiskDetailsComponent } from './admo-risk-details.component';

describe('AdmoRiskDetailsComponent', () => {
  let component: AdmoRiskDetailsComponent;
  let fixture: ComponentFixture<AdmoRiskDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoRiskDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoRiskDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
