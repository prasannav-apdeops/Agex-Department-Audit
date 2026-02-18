import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkpaperSectionComponent } from './workpaper-section.component';

describe('WorkpaperSectionComponent', () => {
  let component: WorkpaperSectionComponent;
  let fixture: ComponentFixture<WorkpaperSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WorkpaperSectionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkpaperSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
