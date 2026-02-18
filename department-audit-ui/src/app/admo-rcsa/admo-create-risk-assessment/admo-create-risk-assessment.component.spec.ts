import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoCreateRiskAssessmentComponent } from './admo-create-risk-assessment.component';

describe('AdmoCreateRiskAssessmentComponent', () => {
  let component: AdmoCreateRiskAssessmentComponent;
  let fixture: ComponentFixture<AdmoCreateRiskAssessmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoCreateRiskAssessmentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoCreateRiskAssessmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
