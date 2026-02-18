import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { EwraRiskSubCategoryComponent } from './ewra-risk-sub-category.component';

describe('EwraRiskSubCategoryComponent', () => {
  let component: EwraRiskSubCategoryComponent;
  let fixture: ComponentFixture<EwraRiskSubCategoryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ EwraRiskSubCategoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EwraRiskSubCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
