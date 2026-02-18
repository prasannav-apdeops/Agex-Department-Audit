import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnitLevelGridComponent } from './unit-level-grid.component';

describe('UnitLevelGridComponent', () => {
  let component: UnitLevelGridComponent;
  let fixture: ComponentFixture<UnitLevelGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UnitLevelGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnitLevelGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
