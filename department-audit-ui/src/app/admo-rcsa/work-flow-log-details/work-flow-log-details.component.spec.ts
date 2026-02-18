import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkFlowLogDetailsComponent } from './work-flow-log-details.component';

describe('WorkFlowLogDetailsComponent', () => {
  let component: WorkFlowLogDetailsComponent;
  let fixture: ComponentFixture<WorkFlowLogDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WorkFlowLogDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkFlowLogDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
