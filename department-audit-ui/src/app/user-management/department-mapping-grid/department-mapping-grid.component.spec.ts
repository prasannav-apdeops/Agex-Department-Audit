import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DepartmentMappingGridComponent } from './department-mapping-grid.component';

describe('DepartmentMappingGridComponent', () => {
  let component: DepartmentMappingGridComponent;
  let fixture: ComponentFixture<DepartmentMappingGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DepartmentMappingGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DepartmentMappingGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
