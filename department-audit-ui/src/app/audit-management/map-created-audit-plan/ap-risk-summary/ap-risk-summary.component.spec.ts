import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApRiskSummaryComponent } from './ap-risk-summary.component';

describe('ApRiskSummaryComponent', () => {
  let component: ApRiskSummaryComponent;
  let fixture: ComponentFixture<ApRiskSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApRiskSummaryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApRiskSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
