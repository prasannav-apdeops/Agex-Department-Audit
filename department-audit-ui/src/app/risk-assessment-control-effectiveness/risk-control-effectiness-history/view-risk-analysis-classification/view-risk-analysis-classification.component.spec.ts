import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ViewRiskAnalysisClassificationComponent } from './view-risk-analysis-classification.component';

describe('ViewRiskAnalysisClassificationComponent', () => {
  let component: ViewRiskAnalysisClassificationComponent;
  let fixture: ComponentFixture<ViewRiskAnalysisClassificationComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ViewRiskAnalysisClassificationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewRiskAnalysisClassificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
