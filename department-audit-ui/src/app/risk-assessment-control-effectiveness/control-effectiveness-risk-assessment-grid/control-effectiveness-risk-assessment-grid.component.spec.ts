import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ControlEffectivenessRiskAssessmentGridComponent } from './control-effectiveness-risk-assessment-grid.component';

describe('ControlEffectivenessRiskAssessmentGridComponent', () => {
  let component: ControlEffectivenessRiskAssessmentGridComponent;
  let fixture: ComponentFixture<ControlEffectivenessRiskAssessmentGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ControlEffectivenessRiskAssessmentGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ControlEffectivenessRiskAssessmentGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
