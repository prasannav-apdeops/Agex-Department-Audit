import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DGLevelGridComponent } from './dglevel-grid.component';

describe('DGLevelGridComponent', () => {
  let component: DGLevelGridComponent;
  let fixture: ComponentFixture<DGLevelGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DGLevelGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DGLevelGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
