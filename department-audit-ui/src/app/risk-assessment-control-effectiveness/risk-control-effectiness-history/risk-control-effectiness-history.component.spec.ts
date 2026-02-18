import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RiskControlEffectinessHistoryComponent } from './risk-control-effectiness-history.component';

describe('RiskControlEffectinessHistoryComponent', () => {
  let component: RiskControlEffectinessHistoryComponent;
  let fixture: ComponentFixture<RiskControlEffectinessHistoryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RiskControlEffectinessHistoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RiskControlEffectinessHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
