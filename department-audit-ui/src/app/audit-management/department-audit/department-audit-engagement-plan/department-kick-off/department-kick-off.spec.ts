import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentKickOffComponent } from './department-kick-off.component';

describe('DepartmentKickOffComponent', () => {
  let component: DepartmentKickOffComponent;
  let fixture: ComponentFixture<DepartmentKickOffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DepartmentKickOffComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DepartmentKickOffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
