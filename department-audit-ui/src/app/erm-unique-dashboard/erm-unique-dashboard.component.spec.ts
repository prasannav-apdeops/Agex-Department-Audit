import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ErmUniqueDashboardComponent } from './erm-unique-dashboard.component';

describe('ErmUniqueDashboardComponent', () => {
  let component: ErmUniqueDashboardComponent;
  let fixture: ComponentFixture<ErmUniqueDashboardComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ErmUniqueDashboardComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ErmUniqueDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
