import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RiskAddInfoComponent } from './risk-add-info.component';

describe('RiskAddInfoComponent', () => {
  let component: RiskAddInfoComponent;
  let fixture: ComponentFixture<RiskAddInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RiskAddInfoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RiskAddInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
