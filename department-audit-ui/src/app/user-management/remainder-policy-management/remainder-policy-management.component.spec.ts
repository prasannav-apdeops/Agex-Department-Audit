import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RemainderPolicyManagementComponent } from './remainder-policy-management.component';

describe('RemainderPolicyManagementComponent', () => {
  let component: RemainderPolicyManagementComponent;
  let fixture: ComponentFixture<RemainderPolicyManagementComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RemainderPolicyManagementComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RemainderPolicyManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
