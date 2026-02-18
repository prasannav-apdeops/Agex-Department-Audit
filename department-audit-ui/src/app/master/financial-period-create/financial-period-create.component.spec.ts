import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { FinancialPeriodCreateComponent } from './financial-period-create.component';

describe('FinancialPeriodCreateComponent', () => {
  let component: FinancialPeriodCreateComponent;
  let fixture: ComponentFixture<FinancialPeriodCreateComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FinancialPeriodCreateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinancialPeriodCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
