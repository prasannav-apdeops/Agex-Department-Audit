import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RemainderITRiskManagementComponent } from './remainder-itrisk-management.component';

describe('RemainderITRiskManagementComponent', () => {
  let component: RemainderITRiskManagementComponent;
  let fixture: ComponentFixture<RemainderITRiskManagementComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RemainderITRiskManagementComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RemainderITRiskManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
