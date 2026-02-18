import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DepartmentMappingComponent } from './department-mapping.component';

describe('DepartmentMappingComponent', () => {
  let component: DepartmentMappingComponent;
  let fixture: ComponentFixture<DepartmentMappingComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DepartmentMappingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DepartmentMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
