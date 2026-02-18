import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CreateRiskAssessmentComponent } from './create-risk-assessment.component';

describe('CreateRiskAssessmentComponent', () => {
  let component: CreateRiskAssessmentComponent;
  let fixture: ComponentFixture<CreateRiskAssessmentComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateRiskAssessmentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateRiskAssessmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
