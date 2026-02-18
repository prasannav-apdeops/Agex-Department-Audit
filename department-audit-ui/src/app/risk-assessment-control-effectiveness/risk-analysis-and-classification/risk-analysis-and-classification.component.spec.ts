import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RiskAnalysisAndClassificationComponent } from './risk-analysis-and-classification.component';

describe('RiskAnalysisAndClassificationComponent', () => {
  let component: RiskAnalysisAndClassificationComponent;
  let fixture: ComponentFixture<RiskAnalysisAndClassificationComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RiskAnalysisAndClassificationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RiskAnalysisAndClassificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
