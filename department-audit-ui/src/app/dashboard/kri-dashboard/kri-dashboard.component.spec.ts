import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { KriDashboardComponent } from './kri-dashboard.component';

describe('KriDashboardComponent', () => {
  let component: KriDashboardComponent;
  let fixture: ComponentFixture<KriDashboardComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ KriDashboardComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(KriDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
