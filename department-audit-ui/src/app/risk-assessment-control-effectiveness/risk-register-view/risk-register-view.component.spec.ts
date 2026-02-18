import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RiskRegisterViewComponent } from './risk-register-view.component';

describe('RiskRegisterViewComponent', () => {
  let component: RiskRegisterViewComponent;
  let fixture: ComponentFixture<RiskRegisterViewComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RiskRegisterViewComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RiskRegisterViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
