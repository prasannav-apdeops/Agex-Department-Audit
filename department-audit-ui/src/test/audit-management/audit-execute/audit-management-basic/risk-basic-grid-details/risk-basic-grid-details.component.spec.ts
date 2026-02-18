import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RiskBasicGridDetailsComponent } from './risk-basic-grid-details.component';

describe('RiskBasicGridDetailsComponent', () => {
  let component: RiskBasicGridDetailsComponent;
  let fixture: ComponentFixture<RiskBasicGridDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RiskBasicGridDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RiskBasicGridDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
