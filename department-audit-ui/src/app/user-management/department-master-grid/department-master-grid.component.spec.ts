import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DepartmentMasterGridComponent } from './department-master-grid.component';

describe('DepartmentMasterGridComponent', () => {
  let component: DepartmentMasterGridComponent;
  let fixture: ComponentFixture<DepartmentMasterGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DepartmentMasterGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DepartmentMasterGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
