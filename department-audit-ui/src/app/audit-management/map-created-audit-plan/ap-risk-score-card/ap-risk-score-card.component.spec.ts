import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApRiskScoreCardComponent } from './ap-risk-score-card.component';

describe('ApRiskScoreCardComponent', () => {
  let component: ApRiskScoreCardComponent;
  let fixture: ComponentFixture<ApRiskScoreCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApRiskScoreCardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApRiskScoreCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
