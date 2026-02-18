import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { GridComponent } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor } from '@progress/kendo-data-query';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { AdmoRiskAssessmentCreateDetails } from '../admo-modal/admo-risk-assessment-control';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UtilityFileService } from '../utils/utility-file.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
@Component({
  selector: 'grc-admo-residual-iamanager-business-review',
  templateUrl: './admo-residual-iamanager-business-review.component.html',
  styleUrls: ['./admo-residual-iamanager-business-review.component.scss']
})
export class AdmoResidualIAManagerBusinessReviewComponent implements OnInit {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public skip = 0;
  public maxGridWidth: any;
  public minGridHeight = "100px";
  public isLoading: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public gridInherentList: any = [];
  public routerLink: any;
  public admoRiskAssessmentCreateDetails: any = AdmoRiskAssessmentCreateDetails;
  public showAcceptDecline = false;
  public dialogBoxTitle: string;
  public typeAcceptDecline: string;
  public reasonForRemarks: string;
  public activeDeactiveMessage: string;
  public acceptDeclineReason: string;
  public acceptDeclineForm: FormGroup;
  public existingControlForm: FormGroup;
  public isIAManagerBusinessReview: boolean = false;
  public iaManagerBusinessReview: string;
  public isExtingControlDisable = false;
  public isExtingControl = false;
  public isExistingControl = false;
  public dialogBoxTitleExisting: string;
  public existingCOntrolDetials: any;
   public viewAllText = 'admo.risk.view.all.details';
  public riskdetailsColumns = [
    { field: 'aeRiskId', title: 'admo.master.management.RiskId', width: 180, visible: true },
    { field: 'aeActivity', title: 'admo.risk.assessment.activity', width: 250, visible: true },
    { field: 'aeObjective', title: 'admo.risk.assessment.objective', width: 250, visible: true },
    { field: 'riskScenarioTitle', title: 'admo.risk.assessment.riskScenarioTitle', width: 250, visible: true },
    { field: 'riskDescription', title: 'admo.risk.assessment.riskDescriptionStatement', width: 250, visible: true },
    { field: 'riskClassification', title: 'admo.risk.classification', width: 250, visible: true },
    { field: 'rootCause', title: 'admo.risk.assessment.rootcause', width: 250, visible: true },
    { field: 'consequences', title: 'admo.risk.assessment.consequences', width: 250, visible: true },
    { field: 'riskType', title: 'admo.master.management.Risk.category', width: 250, visible: true },
    { field: 'riskOwner', title: 'Risk Owner', width: 250, visible: true },
    { field: 'likelihoodScore', title: 'admo.risk.assessment.inherent.risk.likelihood', width: 250, visible: false },
    { field: 'likelihoodRating', title: 'admo.risk.assessment.inherent.risk.likelihood.rating', width: 250, visible: false },
    { field: 'impactScore', title: 'admo.risk.assessment.inherent.risk.impact', width: 250, visible: false },
    { field: 'impactRating', title: 'admo.risk.assessment.inherent.risk.impact.rating', width: 250, visible: false },
    { field: 'inherentRiskRating', title: 'admo.risk.assessment.inherent.risk.rating', width: 250, visible: false },
    { field: 'existingControl', title: 'admo.residual.risk.existing.controls', width: 250, visible: false },
    { field: 'existingControlAttachmentLink', title: 'admo.risk.details.risk.supporting.document.link', width: 250, visible: false },
    { field: 'feedbackonControl', title: 'admo.risk.details.risk.feedback.control', width: 250, visible: false },
    { field: 'expectedControls', title: 'admo.residual.risk.standard.controls', width: 250, visible: false },
    { field: 'controlType', title: 'admo.master.management.controlType', width: 250, visible: false },
    { field: 'evaluationOfCurrentControls', title: 'admo.residual.risk.evaluation.controls', width: 250, visible: false },
    { field: 'controlRating', title: 'admo.residual.risk.control.rating', width: 250, visible: false },
    { field: 'residualRiskRating', title: 'admo.residual.risk.rating', width: 250, visible: false },
    { field: 'residualRiskMgmt', title: 'admo.residual.risk.management', width: 250, visible: false },
    { field: 'auditRecommendation', title: 'admo.residual.risk.audit.recommendation', width: 250, visible: false }
  ];
  constructor(
    private router: Router,
    private admoService: AdmoRCSAService,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute,
    private fb: FormBuilder,
    private utilityFile: UtilityFileService
    
  ) {
    this.activatedRoute.queryParams.subscribe((params: any) => {
      console.log(params);
      this.routerLink = params;
    });
  }

    public hasWriteAccess: boolean = false;
    public hasWritePermission() {
      let roles = ["ADMO_ROLE_RRA_W_ERM"];
      this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
    }
  
    
  ngOnInit(): void {
    // Initialization logic here
    this.hasWritePermission();
    this.getScreenSize();
    this.admoRiskAssessmentCreateDetails = this.admoService.admoRiskAssessmentCreateDetails;
    const { iaResidualSubmitFlag, iaResidualSubmitButtonFlag ,poResidualSubmitButtonFlag} = this.admoRiskAssessmentCreateDetails;
    const areBothFlagsSubmitted = iaResidualSubmitFlag === 'Y' && iaResidualSubmitButtonFlag === 'Y' && poResidualSubmitButtonFlag === 'Y';

    this.isIAManagerBusinessReview = !areBothFlagsSubmitted;
    this.iaManagerBusinessReview = this.isIAManagerBusinessReview ? 'admo.risk.assessment.ia.manager.review' : 'admo.risk.assessment.business.review';
    this.getInherentRiskAll(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
    this.loadAcceptDeclineForm();
  }

    get visibleColumns() {
    return this.riskdetailsColumns.filter(col => col.visible);
  }

  public toggleGroupFields = ['likelihoodScore', 'likelihoodRating', 'impactScore', 'impactRating',
    'inherentRiskRating', 'existingControl','existingControlAttachmentLink','feedbackonControl',
    'expectedControls', 'controlType', 'evaluationOfCurrentControls', 'controlRating',
    'residualRiskRating', 'residualRiskMgmt', 'auditRecommendation'];

  public toggleGroupColumns(): void {
    const isAnyVisible = this.riskdetailsColumns
      .filter(col => this.toggleGroupFields.includes(col.field))
      .some(col => col.visible);
    this.riskdetailsColumns.forEach(col => {
      if (this.toggleGroupFields.includes(col.field)) {
        col.visible = !isAnyVisible;
      }
    });
    this.viewAllText = isAnyVisible ? 'admo.risk.view.all.details' : 'admo.risk.view.all.reset';
  }

  public getInherentRiskAll(aeRiskAssessmentId: any): void {
    this.isLoading = true;
    this.admoService.getAllRiskDetails(aeRiskAssessmentId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.isLoading = false;
          this.gridInherentList = response.result;
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.isLoading = false;
      },
    });
  }

  get allInherentFlagsYes(): boolean {
    return this.gridInherentList.length > 0 && this.gridInherentList.every((item: any) => item.existingControlFlag === 'Y');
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


  public acceptWorkFlow(type: string): void {
    this.showAcceptDecline = true;
    this.typeAcceptDecline = type;
    this.dialogBoxTitle = type === 'ACCEPT' ? 'admo.risk.assessment.accept' : 'admo.risk.assessment.decline';
    this.reasonForRemarks = type === 'ACCEPT' ? 'admo.risk.assessment.reason.for.accept' : 'admo.risk.assessment.reason.for.decline';
    this.activeDeactiveMessage = type === 'ACCEPT' ? 'admo.risk.assessment.do.you.want.accept' : 'admo.risk.assessment.do.you.want.decline';
    this.acceptDeclineReason = type === 'ACCEPT' ? 'admo.risk.assessment.accept.reason.req' : 'admo.risk.assessment.decline.reason.req';
  }

  public checkTrim(): void {
    this.getTrimmedLevelValue();
  }
  public loadAcceptDeclineForm(): void {
    this.acceptDeclineForm = this.fb.group({
      reason: ['', Validators.required],
    })
  }
  
  public urlValidateCheck(value: any): void {
    const urlPattern = /^(https?:\/\/)?(www\.)?[a-zA-Z0-9\.\-]+\.[a-zA-Z]{2,5}(\.[a-zA-Z]{2,5})?(\/.*)?$/;
    if (value.aeAttachmentLink && !urlPattern.test(value.aeAttachmentLink)) {
      this.isSaveDisabled = true;
      this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.risk.details.attachment.error'));
    } else {
      this.isSaveDisabled = false;
    }
  }
  

  private getTrimmedLevelValue(): string {
    let levelValue = this.acceptDeclineForm.get('reason')?.value;
    if (typeof levelValue === 'string') {
      levelValue = levelValue.trim();
      this.acceptDeclineForm.get('reason')?.setValue(levelValue, { emitEvent: false });
    }
    return levelValue;
  }

  public isConfirmDisable = false;
  public acceptDeclineSubmit(): void {
    if (this.acceptDeclineForm.valid) {
      this.isConfirmDisable = true;
      const json = {
        assessmentId: this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId,
        aeRiskStage: "RESIDUAL_RISK",
        aeAction: this.typeAcceptDecline,
        actionByRole: this.isIAManagerBusinessReview ? "IA_MANAGER" : 'BUSINESS_OWNER',
        reason: this.getTrimmedLevelValue()
      };
      this.submitRiskAssessment(json);
    } else {
      this.acceptDeclineForm.markAllAsTouched();

    }
  }

  private submitRiskAssessment(payload: any): void {
    this.admoService.workFlowIAManagerApproval(payload).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.showReviewAcceptedNotification(response.result);
          this.router.navigate(["/side-navbar", "admo-review-risk-assessment"]);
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

  
    getRiskRatingClass(risk: string): string {
    return this.utilityFile.getRiskRatingClass(risk);
  }

 
  acceptDeclineCancel(): void {
    this.showAcceptDecline = false;
    this.acceptDeclineForm.reset();
  }
 
  public inherentRiskFormControl(riskAssessmentId: any): void {
    this.existingCOntrolDetials = riskAssessmentId;
    console.log(this.existingCOntrolDetials);
    this.isExistingControl = true;
    this.dialogBoxTitleExisting = this.ewsNotificationService.getTranslatedMessageSplit(
      `admo.residual.risk.existing.controls`,
      riskAssessmentId.aeRiskId
    );
  }
  public cancelInherentRisk(): void {
    this.isExistingControl = false;
  }

  public checkTrimControl(): void {
    this.getTrimmedLevelValueControl();
  }
  private getTrimmedLevelValueControl(): string {
    let levelValue = this.existingControlForm.get('existingControl')?.value;
    if (typeof levelValue === 'string') {
      levelValue = levelValue.trim();
      this.existingControlForm.get('existingControl')?.setValue(levelValue, { emitEvent: false });
    }
    return levelValue;
  }
  public saveExistingControl(): void {
    this.isExtingControlDisable = true;
    this.admoService.existingControls(this.existingCOntrolDetials, this.existingControlForm.value).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(
            this.ewsNotificationService.getLangVal('admo.residual.risk.existing.controls.success')
          );
          this.isExistingControl = false;
          this.existingControlForm.reset();
          this.getInherentRiskAll(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
          this.isExtingControlDisable = false;
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.isExtingControlDisable = false;
      },
    });
  }

  public cancelExistingControl(): void {
    this.isExistingControl = false;
    this.existingControlForm.reset();
  }

 
  public isSaveDisabled = false;
  public onSave(dataItem: any): void {
    console.log(dataItem);
    this.isSaveDisabled = true;
    this.admoService.updateRiskNew(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, dataItem).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.riskDetail.update'));
          this.getInherentRiskAll(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
          this.isSaveDisabled = false;
          dataItem.isEditing = false;
          dataItem.isCancel = false;
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.isSaveDisabled = false;
        dataItem.isEditing = false;
          dataItem.isCancel = false;
      },
    });
  }
  

// public isSaveDisabled(dataItem: any): boolean {
//   const noAttachment = !dataItem?.aeAttachmentLink || dataItem.aeAttachmentLink.trim() === '';
//   const noRemarks = !dataItem?.aeRemarks || dataItem.aeRemarks.trim() === '';
//   return (noAttachment && noRemarks) || dataItem?.isSaving;
// }
  public onEdit(dataItem: any): void {
    dataItem.isEditing = true;
    dataItem.isCancel = true;
  }

  public cancelRisk(dataItem: any): void {
    dataItem.isEditing = false;
    dataItem.isCancel = false;
    this.getInherentRiskAll(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
  }

}
