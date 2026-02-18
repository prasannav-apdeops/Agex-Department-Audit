import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoInherentRiskFormComponent } from './admo-inherent-risk-form.component';

describe('AdmoInherentRiskFormComponent', () => {
  let component: AdmoInherentRiskFormComponent;
  let fixture: ComponentFixture<AdmoInherentRiskFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoInherentRiskFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoInherentRiskFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
