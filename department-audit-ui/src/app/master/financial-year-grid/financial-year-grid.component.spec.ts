import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { FinancialYearGridComponent } from './financial-year-grid.component';

describe('FinancialYearGridComponent', () => {
  let component: FinancialYearGridComponent;
  let fixture: ComponentFixture<FinancialYearGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FinancialYearGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinancialYearGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
