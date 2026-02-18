import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoCreateActionPlanDetailsComponent } from './admo-create-action-plan-details.component';

describe('AdmoCreateActionPlanDetailsComponent', () => {
  let component: AdmoCreateActionPlanDetailsComponent;
  let fixture: ComponentFixture<AdmoCreateActionPlanDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoCreateActionPlanDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoCreateActionPlanDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
