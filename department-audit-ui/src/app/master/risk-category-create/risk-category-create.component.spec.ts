import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RiskCategoryCreateComponent } from './risk-category-create.component';

describe('RiskCategoryCreateComponent', () => {
  let component: RiskCategoryCreateComponent;
  let fixture: ComponentFixture<RiskCategoryCreateComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RiskCategoryCreateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RiskCategoryCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
