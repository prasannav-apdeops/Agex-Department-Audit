import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RiskContainmentStatusComponent } from './risk-containment-status.component';

describe('RiskContainmentStatusComponent', () => {
  let component: RiskContainmentStatusComponent;
  let fixture: ComponentFixture<RiskContainmentStatusComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RiskContainmentStatusComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RiskContainmentStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
