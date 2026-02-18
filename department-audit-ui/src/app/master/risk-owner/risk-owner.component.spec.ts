import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RiskOwnerComponent } from './risk-owner.component';

describe('RiskOwnerComponent', () => {
  let component: RiskOwnerComponent;
  let fixture: ComponentFixture<RiskOwnerComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RiskOwnerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RiskOwnerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
