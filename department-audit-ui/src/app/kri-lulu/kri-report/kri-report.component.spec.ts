import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { KriReportComponent } from './kri-report.component';

describe('KriReportComponent', () => {
  let component: KriReportComponent;
  let fixture: ComponentFixture<KriReportComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ KriReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(KriReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
