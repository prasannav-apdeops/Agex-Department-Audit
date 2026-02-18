import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportApprovalRejectCommonComponent } from './report-approval-reject-common.component';

describe('ReportApprovalRejectCommonComponent', () => {
  let component: ReportApprovalRejectCommonComponent;
  let fixture: ComponentFixture<ReportApprovalRejectCommonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReportApprovalRejectCommonComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReportApprovalRejectCommonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
