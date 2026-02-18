import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { MapKriLuluComponent } from './map-kri-lulu.component';

describe('MapKriLuluComponent', () => {
  let component: MapKriLuluComponent;
  let fixture: ComponentFixture<MapKriLuluComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ MapKriLuluComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MapKriLuluComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
