import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentScoreCardComponent } from './department-score-card.component';

describe('DepartmentScoreCardComponent', () => {
  let component: DepartmentScoreCardComponent;
  let fixture: ComponentFixture<DepartmentScoreCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DepartmentScoreCardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DepartmentScoreCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
