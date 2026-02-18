import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { MapCategoryLuluComponent } from './map-category-lulu.component';

describe('MapCategoryLuluComponent', () => {
  let component: MapCategoryLuluComponent;
  let fixture: ComponentFixture<MapCategoryLuluComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ MapCategoryLuluComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MapCategoryLuluComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
