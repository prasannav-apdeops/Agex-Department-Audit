import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RiskClassificationCreateComponent } from './risk-classification-create.component';

describe('RiskClassificationCreateComponent', () => {
  let component: RiskClassificationCreateComponent;
  let fixture: ComponentFixture<RiskClassificationCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RiskClassificationCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RiskClassificationCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
