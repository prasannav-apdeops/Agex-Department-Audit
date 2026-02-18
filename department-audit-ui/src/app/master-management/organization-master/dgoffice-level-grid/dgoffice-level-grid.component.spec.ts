import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DGOfficeLevelGridComponent } from './dgoffice-level-grid.component';

describe('DGOfficeLevelGridComponent', () => {
  let component: DGOfficeLevelGridComponent;
  let fixture: ComponentFixture<DGOfficeLevelGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DGOfficeLevelGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DGOfficeLevelGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
