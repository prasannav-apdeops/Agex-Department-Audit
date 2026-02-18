import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { InherantHeatmapListRcsaComponent } from './inherant-heatmap-list-rcsa.component';

describe('InherantHeatmapListRcsaComponent', () => {
  let component: InherantHeatmapListRcsaComponent;
  let fixture: ComponentFixture<InherantHeatmapListRcsaComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ InherantHeatmapListRcsaComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InherantHeatmapListRcsaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
