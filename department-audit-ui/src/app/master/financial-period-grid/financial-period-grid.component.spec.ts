import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { FinancialPeriodGridComponent } from './financial-period-grid.component';

describe('FinancialPeriodGridComponent', () => {
  let component: FinancialPeriodGridComponent;
  let fixture: ComponentFixture<FinancialPeriodGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FinancialPeriodGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinancialPeriodGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
