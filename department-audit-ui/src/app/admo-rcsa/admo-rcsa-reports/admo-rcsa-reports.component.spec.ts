import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoRcsaReportsComponent } from './admo-rcsa-reports.component';

describe('AdmoRcsaReportsComponent', () => {
  let component: AdmoRcsaReportsComponent;
  let fixture: ComponentFixture<AdmoRcsaReportsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoRcsaReportsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoRcsaReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
