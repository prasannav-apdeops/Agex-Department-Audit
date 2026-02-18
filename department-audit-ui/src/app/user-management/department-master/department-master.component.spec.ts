import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DepartmentMasterComponent } from './department-master.component';

describe('DepartmentMasterComponent', () => {
  let component: DepartmentMasterComponent;
  let fixture: ComponentFixture<DepartmentMasterComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DepartmentMasterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DepartmentMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
