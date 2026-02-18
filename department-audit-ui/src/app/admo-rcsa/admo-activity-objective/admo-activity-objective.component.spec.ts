import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoActivityObjectiveComponent } from './admo-activity-objective.component';

describe('AdmoActivityObjectiveComponent', () => {
  let component: AdmoActivityObjectiveComponent;
  let fixture: ComponentFixture<AdmoActivityObjectiveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoActivityObjectiveComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoActivityObjectiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
