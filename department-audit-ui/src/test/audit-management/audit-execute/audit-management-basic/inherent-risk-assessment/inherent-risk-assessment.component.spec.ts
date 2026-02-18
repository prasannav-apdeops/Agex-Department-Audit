import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InherentRiskAssessmentComponent } from './inherent-risk-assessment.component';

describe('InherentRiskAssessmentComponent', () => {
  let component: InherentRiskAssessmentComponent;
  let fixture: ComponentFixture<InherentRiskAssessmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InherentRiskAssessmentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InherentRiskAssessmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
