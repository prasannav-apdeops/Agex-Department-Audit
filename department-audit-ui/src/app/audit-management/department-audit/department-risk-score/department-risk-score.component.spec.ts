import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentRiskScoreComponent } from './department-risk-score.component';

describe('DepartmentRiskScoreComponent', () => {
  let component: DepartmentRiskScoreComponent;
  let fixture: ComponentFixture<DepartmentRiskScoreComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DepartmentRiskScoreComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DepartmentRiskScoreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
