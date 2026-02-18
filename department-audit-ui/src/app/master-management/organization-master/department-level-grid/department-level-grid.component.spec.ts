import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentLevelGridComponent } from './department-level-grid.component';

describe('DepartmentLevelGridComponent', () => {
  let component: DepartmentLevelGridComponent;
  let fixture: ComponentFixture<DepartmentLevelGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DepartmentLevelGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DepartmentLevelGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
