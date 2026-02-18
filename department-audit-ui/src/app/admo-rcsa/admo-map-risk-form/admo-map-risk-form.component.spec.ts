import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoMapRiskFormComponent } from './admo-map-risk-form.component';

describe('AdmoMapRiskFormComponent', () => {
  let component: AdmoMapRiskFormComponent;
  let fixture: ComponentFixture<AdmoMapRiskFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoMapRiskFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoMapRiskFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
