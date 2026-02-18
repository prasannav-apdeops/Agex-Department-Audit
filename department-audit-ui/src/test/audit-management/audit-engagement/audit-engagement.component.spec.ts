import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { AuditEngagementComponent } from './audit-engagement.component'

describe('AuditEngagementComponent', () => {
  let component: AuditEngagementComponent;
  let fixture: ComponentFixture<AuditEngagementComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ AuditEngagementComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AuditEngagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
