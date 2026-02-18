import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RiskCategoryMasterCreateComponent } from './risk-category-master-create.component';

describe('RiskCategoryMasterCreateComponent', () => {
  let component: RiskCategoryMasterCreateComponent;
  let fixture: ComponentFixture<RiskCategoryMasterCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RiskCategoryMasterCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RiskCategoryMasterCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
