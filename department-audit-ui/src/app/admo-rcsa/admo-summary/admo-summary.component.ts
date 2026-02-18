import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { GridComponent } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor } from '@progress/kendo-data-query';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UtilityFileService } from '../utils/utility-file.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
@Component({
  selector: 'grc-admo-summary',
  templateUrl: './admo-summary.component.html',
  styleUrls: ['./admo-summary.component.scss']
})
export class AdmoSummaryComponent implements OnInit {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public skip = 0;
  public maxGridWidth: any;
  public minGridHeight = "100px";
  public loading: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public resumeAllDetails: any[] = [];
  public assessmentSummaryDetails: any = [];
  public routerLink: any;
  public isShowApproveReject = false;
  public dialogBoxTitle: string;
  public dialogActivityObjective: string;
  public typeApproveReject: string;
  public reasonForRemarks: string;
  public activeDeactiveMessage: string;
  public approveRejectError: string;
  public approveRejectForm: FormGroup;
  public isApproveReject: boolean = false;
  public isApprovalSummary: boolean = false;
  public isViewActivityObjective: boolean = false;
  public isShowActivityForm = false;
  public isShowObjectiveForm = false;

  constructor(
    private router: Router,
    private admoService: AdmoRCSAService,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute,
    private fb: FormBuilder,
    private utilityFile: UtilityFileService

  ) {
    this.activatedRoute.queryParams.subscribe((params: any) => {
      this.routerLink = params;
    });
  }

  public hasWriteAccess: boolean = false;
  public hasWritePermission() {
    const role = this.shouldShowApproveReject()
      ? "ADMO_ROLE_ARA_W_ERM"
      : "ADMO_ROLE_PRA_W_ERM";

    const tokenSvc = new JwtTokenService();
    this.hasWriteAccess = tokenSvc.hasRoles([role]);
  }

  ngOnInit(): void {
    this.hasWritePermission();
    this.isApproveReject = this.shouldShowApproveReject();
    this.isApprovalSummary = this.shouldShowApprovalSummary();
    this.isViewActivityObjective = this.shouldShowViewActivityObjective();
    this.assessmentSummaryDetails.push(this.admoService.admoRiskAssessmentCreateDetails);
    this.getScreenSize();
    this.loadApproveReject();

  }


  private shouldShowViewActivityObjective(): boolean {
    return this.routerLink.performrisksummary === 'admo-perform-risk' &&
      this.admoService.admoRiskAssessmentCreateDetails?.iaInherentSubmitFlag === 'N';
  }

  private shouldShowApproveReject(): boolean {
    return this.routerLink.approvesummary === 'admo-approve-risk' &&
      this.admoService.admoRiskAssessmentCreateDetails?.finalApproverSubmitFlag === 'N';
  }

  private shouldShowApprovalSummary(): boolean {
    return this.routerLink.approvedashboard === 'admo-approve-dashboard' &&
      this.admoService.admoRiskAssessmentCreateDetails?.finalApproverSubmitFlag === 'Y';
  }
  public loadApproveReject(): void {
    this.approveRejectForm = this.fb.group({
      reason: ['', Validators.required],
    })
  }

  // Add any additional methods or properties needed for your component
  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }

  public showTooltip(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir.toggle(element);
    } else {
      this.tooltipDir.hide();
    }
  }

  public onFilterChange(event): void {
    this.filters = event;
  }

  public sort: SortDescriptor[] = [{
    field: 'riskId',
    dir: 'desc'
  }];

  public onSortChange(event): void {
    this.sortDescriptor = event;
  }
  @HostListener('window:resize', ['$event'])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }



  public back(): void {
    const routeMap: any = {
      'admo-perform-risk': 'admo-perform-risk-assessment',
      'admo-approve-risk': 'admo-approve-risk-assessment',
      'admo-approve-dashboard': 'admo-approve-risk-assessment',
      'admo-residual-risk': 'admo-review-risk-assessment',
      'admo-review-risk': 'admo-review-risk-assessment',
      'create-action-plan-summary': 'admo-create-action-plan',
      'action-plan-tracker': 'admo-action-plan-tracker'
    };
    const allValues = Object.values(this.routerLink);
    const matched: any = allValues.find((value: any) => routeMap[value]);
    const route = routeMap[matched] || 'admo-create-risk-assessment';
    this.router.navigate(['/side-navbar', route]);
  }


  public approveReject(type): void {
    this.isShowApproveReject = true;
    this.typeApproveReject = type;
    this.dialogBoxTitle = type === 'ACCEPT' ? 'admo.risk.assessment.approve' : 'admo.risk.assessment.reject';
    this.reasonForRemarks = type === 'ACCEPT' ? 'admo.risk.assessment.reason.for.approve' : 'admo.risk.assessment.reason.for.reject';
    this.activeDeactiveMessage = type === 'ACCEPT' ? 'admo.risk.assessment.do.you.want.approve' : 'admo.risk.assessment.do.you.want.reject';
    this.approveRejectError = type === 'ACCEPT' ? 'admo.risk.assessment.approve.reason.req' : 'admo.risk.assessment.reject.reason.req';
  }

  acceptDeclineCancel(): void {
    this.isShowApproveReject = false;
    this.approveRejectForm.reset();
  }
  public checkTrim(): void {
    this.getTrimmedLevelValue();
  }
  private getTrimmedLevelValue(): string {
    let levelValue = this.approveRejectForm.get('reason')?.value;
    if (typeof levelValue === 'string') {
      levelValue = levelValue.trim();
      this.approveRejectForm.get('reason')?.setValue(levelValue, { emitEvent: false });
    }
    return levelValue;
  }

  public isConfirmDisable = false;
  public acceptDeclineSubmit(): void {
    if (this.approveRejectForm.valid) {
      this.isConfirmDisable = true;
      const json = {
        assessmentId: this.admoService.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId,
        aeRiskStage: "FINAL_APPROVAL",
        aeAction: this.typeApproveReject,
        actionByRole: 'APPROVER',
        reason: this.getTrimmedLevelValue()
      };
      this.submitRiskAssessment(json);
    } else {
      this.approveRejectForm.markAllAsTouched();
    }
  }

  private submitRiskAssessment(payload: any): void {
    this.admoService.workFlowIAManagerApproval(payload).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.showReviewAcceptedNotification(response.result);
          this.router.navigate(["/side-navbar", "admo-approve-risk-assessment"]);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(
          this.ewsNotificationService.getLangVal(err.error.errorMsg)
        );
        this.isConfirmDisable = false;
      },
    });
  }

  private showReviewAcceptedNotification(messageKey): void {
    this.ewsNotificationService.showNotification(
      this.ewsNotificationService.getLangVal(messageKey?.statusAfter)
    );
  }
  getRiskColorClass(risk: string): string {
    return this.utilityFile.getRiskColorClass(risk);
  }
  getResidualRiskColorClass(risk: string): string {
    return this.utilityFile.getResidualRiskColorClass(risk);
  }



  public openActivityObjective(type: 'ACTIVITY' | 'OBJECTIVE'): void {
    const keyMap = {
      ACTIVITY: 'admo.risk.assessment.ae.activity',
      OBJECTIVE: 'admo.risk.assessment.ae.objective'
    };
    this.isShowActivityForm = false;
    this.isShowObjectiveForm = false;
    if (keyMap[type]) {
      this.isShowActivityForm = type === 'ACTIVITY';
      this.isShowObjectiveForm = type === 'OBJECTIVE';
      this.dialogActivityObjective = this.ewsNotificationService.getTranslatedMessageSplit(
        keyMap[type],
        this.admoService.admoRiskAssessmentCreateDetails?.aeRiskUniqueId
      );
    }
  }

  public declineAcitvityObjective(): void {
    this.isShowActivityForm = false;
    this.isShowObjectiveForm = false;
  }


}
