import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoObjectiveComponent } from './admo-objective.component';

describe('AdmoObjectiveComponent', () => {
  let component: AdmoObjectiveComponent;
  let fixture: ComponentFixture<AdmoObjectiveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoObjectiveComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoObjectiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
