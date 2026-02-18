import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { UpdateKriMetricsLuluComponent } from './update-kri-metrics-lulu.component';

describe('UpdateKriMetricsLuluComponent', () => {
  let component: UpdateKriMetricsLuluComponent;
  let fixture: ComponentFixture<UpdateKriMetricsLuluComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ UpdateKriMetricsLuluComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UpdateKriMetricsLuluComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
