import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RcsaReportsComponent } from './rcsa-reports.component';

describe('RcsaReportsComponent', () => {
  let component: RcsaReportsComponent;
  let fixture: ComponentFixture<RcsaReportsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RcsaReportsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RcsaReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
