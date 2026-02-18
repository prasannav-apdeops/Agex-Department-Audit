import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CategoryWeightageComponent } from './category-weightage.component';

describe('CategoryWeightageComponent', () => {
  let component: CategoryWeightageComponent;
  let fixture: ComponentFixture<CategoryWeightageComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CategoryWeightageComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CategoryWeightageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
