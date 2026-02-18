import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentRiskAssessmentComponent } from './department-risk-assessment.component';

describe('DepartmentRiskAssessmentComponent', () => {
  let component: DepartmentRiskAssessmentComponent;
  let fixture: ComponentFixture<DepartmentRiskAssessmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DepartmentRiskAssessmentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DepartmentRiskAssessmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
