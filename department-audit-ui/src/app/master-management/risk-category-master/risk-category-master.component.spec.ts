import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RiskCategoryMasterComponent } from './risk-category-master.component';

describe('RiskCategoryMasterComponent', () => {
  let component: RiskCategoryMasterComponent;
  let fixture: ComponentFixture<RiskCategoryMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RiskCategoryMasterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RiskCategoryMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
