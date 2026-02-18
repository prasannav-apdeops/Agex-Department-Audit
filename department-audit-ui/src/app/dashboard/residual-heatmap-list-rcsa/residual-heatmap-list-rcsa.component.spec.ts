import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ResidualHeatmapListRcsaComponent } from './residual-heatmap-list-rcsa.component';

describe('ResidualHeatmapListRcsaComponent', () => {
  let component: ResidualHeatmapListRcsaComponent;
  let fixture: ComponentFixture<ResidualHeatmapListRcsaComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ResidualHeatmapListRcsaComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ResidualHeatmapListRcsaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
