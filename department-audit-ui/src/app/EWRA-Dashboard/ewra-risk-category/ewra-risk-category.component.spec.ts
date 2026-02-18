import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { EwraRiskCategoryComponent } from './ewra-risk-category.component';

describe('EwraRiskCategoryComponent', () => {
  let component: EwraRiskCategoryComponent;
  let fixture: ComponentFixture<EwraRiskCategoryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ EwraRiskCategoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EwraRiskCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
