import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SectionLevelGridComponent } from './section-level-grid.component';

describe('SectionLevelGridComponent', () => {
  let component: SectionLevelGridComponent;
  let fixture: ComponentFixture<SectionLevelGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SectionLevelGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SectionLevelGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
