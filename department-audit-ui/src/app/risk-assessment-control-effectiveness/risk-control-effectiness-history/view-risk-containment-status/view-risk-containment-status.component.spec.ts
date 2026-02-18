import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ViewRiskContainmentStatusComponent } from './view-risk-containment-status.component';

describe('ViewRiskContainmentStatusComponent', () => {
  let component: ViewRiskContainmentStatusComponent;
  let fixture: ComponentFixture<ViewRiskContainmentStatusComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ViewRiskContainmentStatusComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewRiskContainmentStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
