import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ViewRiskQuantificationComponent } from './view-risk-quantification.component';

describe('ViewRiskQuantificationComponent', () => {
  let component: ViewRiskQuantificationComponent;
  let fixture: ComponentFixture<ViewRiskQuantificationComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ViewRiskQuantificationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewRiskQuantificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
