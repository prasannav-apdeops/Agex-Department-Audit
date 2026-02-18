import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RiskQuantificationComponent } from './risk-quantification.component';

describe('RiskQuantificationComponent', () => {
  let component: RiskQuantificationComponent;
  let fixture: ComponentFixture<RiskQuantificationComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RiskQuantificationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RiskQuantificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
