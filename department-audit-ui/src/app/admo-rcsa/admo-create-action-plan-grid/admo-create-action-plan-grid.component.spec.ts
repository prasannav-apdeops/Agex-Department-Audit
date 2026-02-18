import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoCreateActionPlanGridComponent } from './admo-create-action-plan-grid.component';

describe('AdmoCreateActionPlanGridComponent', () => {
  let component: AdmoCreateActionPlanGridComponent;
  let fixture: ComponentFixture<AdmoCreateActionPlanGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoCreateActionPlanGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoCreateActionPlanGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
