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
  selector: 'grc-admo-iamanager-review',
  templateUrl: './admo-iamanager-review.component.html',
  styleUrls: ['./admo-iamanager-review.component.scss']
})
export class AdmoIAManagerReviewComponent implements OnInit {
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

  ];

  public hasWriteAccess: boolean = false;
  public hasWritePermission() {
    let roles = ["ADMO_ROLE_RRA_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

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

  ngOnInit(): void {
    // Initialization logic here
    this.hasWritePermission();
    this.getScreenSize();
    this.admoRiskAssessmentCreateDetails = this.admoService.admoRiskAssessmentCreateDetails;
    const { iaInherentSubmitFlag, poInherentSubmitFlag } = this.admoRiskAssessmentCreateDetails;
    const areBothFlagsSubmitted = iaInherentSubmitFlag === 'Y' && poInherentSubmitFlag === 'Y';
    this.isIAManagerBusinessReview = !areBothFlagsSubmitted;
    this.iaManagerBusinessReview = this.isIAManagerBusinessReview ? 'admo.risk.assessment.ia.manager.review' : 'admo.risk.assessment.business.review';
    this.getInherentRiskAll(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
    this.loadAcceptDeclineForm();
    this.loadExistingControlForm();
  }

  public getInherentRiskAll(aeRiskAssessmentId: any): void {
    this.loading = true;
    this.admoService.getAllRiskDetails(aeRiskAssessmentId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.loading = false;
          this.gridInherentList = response.result;
          this.isExtingControl = this.allInherentFlagsYes && !this.isIAManagerBusinessReview ? true : false;
          this.isDeclineShow = this.isExtingControl;
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.loading = false;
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
  public loadExistingControlForm(): void {
    this.existingControlForm = this.fb.group({
      existingControl: ['', Validators.required],
      existingControlAttachmentLink: [''],
    })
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
        aeRiskStage: "INHERENT_RISK",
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

  acceptDeclineCancel(): void {
    this.showAcceptDecline = false;
    this.acceptDeclineForm.reset();
  }

  public isViewMode = false;
  public openExistingControlDialog(data: any, viewMode: boolean): void {
    console.log(data);
    this.existingCOntrolDetials = data;
    this.isExistingControl = true;
    this.isViewMode = viewMode;
    this.dialogBoxTitleExisting = this.ewsNotificationService.getTranslatedMessageSplit(
      `admo.residual.risk.existing.controls`,
      data.aeRiskId
    );

    if (!viewMode) {
      this.existingControlForm.patchValue({
        existingControl: data.existingControl || '',
        existingControlAttachmentLink: data.existingControlAttachmentLink || ''
      });
    }
  }

  public onEditChange(): void {
    this.isExistingControl = true;
    this.saveUpdateText = 'admo.master.management.update';
    console.log(this.existingCOntrolDetials);
    this.isViewMode = false;
    this.existingControlForm.patchValue({
      existingControl: this.existingCOntrolDetials?.existingControl || '',
      existingControlAttachmentLink: this.existingCOntrolDetials?.existingControlAttachmentLink || ''
    });
  }

  public closeExistingControlDialog(): void {
    this.isExistingControl = false;
    this.isViewMode = false;
    this.existingControlForm.reset(); // Optional: clear form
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

  public saveUpdateText = 'admo.master.management.save'
  public saveExistingControl(): void {
    this.isExtingControlDisable = true;
    if (!this.existingControlForm.valid) {
      this.existingControlForm.markAllAsTouched();
      this.isExtingControlDisable = false;
      return;
    }
    const request$ = this.existingCOntrolDetials?.existingControl
      ? this.admoService.existingControlsUpdate(this.existingCOntrolDetials, this.existingControlForm.value)
      : this.admoService.existingControls(this.existingCOntrolDetials, this.existingControlForm.value);
    request$.subscribe({
      next: (response) => this.handleSuccess(response, !!this.existingCOntrolDetials?.existingControl),
      error: (err) => this.handleError(err)
    });
  }

  private handleSuccess(response: any, isUpdate: boolean): void {
    if (response.status === "Success") {
      const messageKey = isUpdate
        ? 'admo.residual.risk.existing.controls.success.update'
        : 'admo.residual.risk.existing.controls.success';
      this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal(messageKey));
      this.isExistingControl = false;
      this.existingControlForm.reset();
      this.getInherentRiskAll(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
    }
    this.isExtingControlDisable = false;
  }

  private handleError(err: any): void {
    this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
    this.isExtingControlDisable = false;
  }


  public cancelExistingControl(): void {
    this.isExistingControl = false;
    this.existingControlForm.reset();
  }

  get visibleColumns() {
    return this.riskdetailsColumns.filter(col => col.visible);
  }

  public toggleGroupFields = ['likelihoodScore', 'likelihoodRating', 'impactScore', 'impactRating',
    'inherentRiskRating', 'existingControl',
  ];

  public isDeclineShow = false
  public toggleGroupColumns(): void {
    const applicableToggleFields = this.toggleGroupFields.filter(field => {
      return field !== 'existingControl' || !this.isIAManagerBusinessReview;
    });
    const isAnyVisible = this.riskdetailsColumns
      .filter(col => applicableToggleFields.includes(col.field))
      .some(col => col.visible);

    this.riskdetailsColumns.forEach(col => {
      if (applicableToggleFields.includes(col.field)) {
        col.visible = !isAnyVisible;
      }
    });
    this.viewAllText = isAnyVisible ? 'admo.risk.view.all.details' : 'admo.risk.view.all.reset';
    if (this.isExtingControl) {
      this.isDeclineShow = true;
    } else {
      this.isDeclineShow = !isAnyVisible;
    }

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
  public urlValidateCheck(value: any): void {
    const urlPattern = /^(https?:\/\/)?(www\.)?[a-zA-Z0-9\.\-]+\.[a-zA-Z]{2,5}(\.[a-zA-Z]{2,5})?(\/.*)?$/;
    if (value.aeAttachmentLink && !urlPattern.test(value.aeAttachmentLink)) {
      this.isSaveDisabled = true;
      this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.risk.details.attachment.error'));
    } else {
      this.isSaveDisabled = false;
    }
  }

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
