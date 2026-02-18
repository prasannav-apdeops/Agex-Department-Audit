import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RiskCategoryComponent } from './risk-category.component';

describe('RiskCategoryComponent', () => {
  let component: RiskCategoryComponent;
  let fixture: ComponentFixture<RiskCategoryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RiskCategoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RiskCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
