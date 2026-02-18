import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SectorLevelGridComponent } from './sector-level-grid.component';

describe('SectorLevelGridComponent', () => {
  let component: SectorLevelGridComponent;
  let fixture: ComponentFixture<SectorLevelGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SectorLevelGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SectorLevelGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
