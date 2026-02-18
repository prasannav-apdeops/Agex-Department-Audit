import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { WorkflowMappingGridComponent } from './workflow-mapping-grid.component';

describe('WorkflowMappingGridComponent', () => {
  let component: WorkflowMappingGridComponent;
  let fixture: ComponentFixture<WorkflowMappingGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ WorkflowMappingGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkflowMappingGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
