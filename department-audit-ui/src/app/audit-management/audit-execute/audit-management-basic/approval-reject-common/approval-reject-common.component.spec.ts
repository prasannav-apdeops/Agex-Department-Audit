import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApprovalRejectCommonComponent } from './approval-reject-common.component';

describe('ApprovalRejectCommonComponent', () => {
  let component: ApprovalRejectCommonComponent;
  let fixture: ComponentFixture<ApprovalRejectCommonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApprovalRejectCommonComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApprovalRejectCommonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
