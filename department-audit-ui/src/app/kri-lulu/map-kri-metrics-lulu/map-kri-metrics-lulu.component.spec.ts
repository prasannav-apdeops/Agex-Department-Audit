import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { MapKriMetricsLuluComponent } from './map-kri-metrics-lulu.component';

describe('MapKriMetricsLuluComponent', () => {
  let component: MapKriMetricsLuluComponent;
  let fixture: ComponentFixture<MapKriMetricsLuluComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ MapKriMetricsLuluComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MapKriMetricsLuluComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
