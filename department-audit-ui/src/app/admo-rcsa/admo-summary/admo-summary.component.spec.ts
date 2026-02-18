import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoSummaryComponent } from './admo-summary.component';

describe('AdmoSummaryComponent', () => {
  let component: AdmoSummaryComponent;
  let fixture: ComponentFixture<AdmoSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoSummaryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
