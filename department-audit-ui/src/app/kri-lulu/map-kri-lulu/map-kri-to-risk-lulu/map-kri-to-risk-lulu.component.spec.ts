import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { MapKriToRiskLuluComponent } from './map-kri-to-risk-lulu.component';

describe('MapKriToRiskLuluComponent', () => {
  let component: MapKriToRiskLuluComponent;
  let fixture: ComponentFixture<MapKriToRiskLuluComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ MapKriToRiskLuluComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MapKriToRiskLuluComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
