import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { SubCategoryWeightageComponent } from './sub-category-weightage.component';

describe('SubCategoryWeightageComponent', () => {
  let component: SubCategoryWeightageComponent;
  let fixture: ComponentFixture<SubCategoryWeightageComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SubCategoryWeightageComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubCategoryWeightageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
