import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { SubsidiryDepartmentComponent } from './subsidiry-department.component';

describe('SubsidiryDepartmentComponent', () => {
  let component: SubsidiryDepartmentComponent;
  let fixture: ComponentFixture<SubsidiryDepartmentComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SubsidiryDepartmentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubsidiryDepartmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
