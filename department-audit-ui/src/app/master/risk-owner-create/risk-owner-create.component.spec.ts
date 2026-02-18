import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RiskOwnerCreateComponent } from './risk-owner-create.component';

describe('RiskOwnerCreateComponent', () => {
  let component: RiskOwnerCreateComponent;
  let fixture: ComponentFixture<RiskOwnerCreateComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RiskOwnerCreateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RiskOwnerCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
