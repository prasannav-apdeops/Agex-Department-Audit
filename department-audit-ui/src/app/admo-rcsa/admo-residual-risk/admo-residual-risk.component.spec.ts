import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoResidualRiskComponent } from './admo-residual-risk.component';

describe('AdmoResidualRiskComponent', () => {
  let component: AdmoResidualRiskComponent;
  let fixture: ComponentFixture<AdmoResidualRiskComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoResidualRiskComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoResidualRiskComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
