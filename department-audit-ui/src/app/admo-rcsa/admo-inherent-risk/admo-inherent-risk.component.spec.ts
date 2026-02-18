import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoInherentRiskComponent } from './admo-inherent-risk.component';

describe('AdmoInherentRiskComponent', () => {
  let component: AdmoInherentRiskComponent;
  let fixture: ComponentFixture<AdmoInherentRiskComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoInherentRiskComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoInherentRiskComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
