import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentLorComponent } from './department-lor.component';

describe('DepartmentLorComponent', () => {
  let component: DepartmentLorComponent;
  let fixture: ComponentFixture<DepartmentLorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DepartmentLorComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DepartmentLorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
