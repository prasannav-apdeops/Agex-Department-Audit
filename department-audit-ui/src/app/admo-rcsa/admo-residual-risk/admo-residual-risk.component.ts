import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AdmoRiskAssessmentCreateDetails } from '../admo-modal/admo-risk-assessment-control';
import { CompositeFilterDescriptor, SortDescriptor } from '@progress/kendo-data-query';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UtilityFileService } from '../utils/utility-file.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
@Component({
  selector: 'grc-admo-residual-risk',
  templateUrl: './admo-residual-risk.component.html',
  styleUrls: ['./admo-residual-risk.component.scss']
})
export class AdmoResidualRiskComponent implements OnInit {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public pageSize = 10;
  public maxGridWidth: any;
  public gridResidualList: any = [];
  public loading = false;
  public gridJson: any;
  public admoRiskAssessmentCreateDetails: any = AdmoRiskAssessmentCreateDetails;
  public minGridHeight = "100px";
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public isInherentFormControl = false;
  public isResidualFormControl = false;
  public dialogBoxTitle: string;
  public dialogResidualTitle: string;
  public residualRiskFormGroup: FormGroup;
  public saveUpdateText: string = "admo.master.management.save";
  public controlTypeList: any = [];
  public residualRiskDetails: any;
  public isAddViewResidualRisk = false;
  public isSaveUpdate: boolean = true;
  public isSaveUpdateDisable = false;
  public isEditInherentRisk = false;
  public viewResidualList: any;
  public isIAManager = false;
  public isIAManagerDisabled = false;
  public isBusinessOwner = false;
  constructor(private admoService: AdmoRCSAService,
    private ewsNotificationService: EwsNotificationService,
    private fb: FormBuilder,
    private router: Router,
    private utilityFile: UtilityFileService
    
  ) { }

  ngOnInit(): void {
    this.hasWritePermission();
    this.getScreenSize();
    this.admoRiskAssessmentCreateDetails = this.admoService.admoRiskAssessmentCreateDetails;
    this.getInherentRiskAll(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
    this.admoService.ResidualRiskFormCancel.subscribe({
      next: (response) => {
        if (response) {
          this.isInherentFormControl = false;
          this.getInherentRiskAll(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      }
    });
    this.getAllcontrolType();
    this.loadResidualRiskForm();

  }

    public hasWriteAccess: boolean = false;
    public hasWritePermission() {
      let roles = ["ADMO_ROLE_PRA_W_ERM"];
      this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
    }

  public loadResidualRiskForm(): void {
    this.residualRiskFormGroup = this.fb.group({
      existingControls: [],
      expectedControls: ['', Validators.required],
      controlType: ['', Validators.required],
      evaluationOfCurrentControls: ['', Validators.required],
      controlRating: [''],
      residualRiskRating: [''],
      residualRiskMgmt: [''],
      feedbackonControl: [''],
      supportDocumentLink: [''],
      auditRecommendation: ['', Validators.required]
    });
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
  @HostListener('window:resize', ['$event'])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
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

  public getInherentRiskAll(aeRiskAssessmentId: any): void {
    this.loading = true;
    this.admoService.getAllRiskDetails(aeRiskAssessmentId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.loading = false;
          this.gridResidualList = response.result;
          const iaFlag = this.admoRiskAssessmentCreateDetails?.iaResidualSubmitFlag;
          this.isIAManager = this.allRedisualAllYes && iaFlag !== 'Y';
          if (this.admoRiskAssessmentCreateDetails?.poResidualSubmitButtonFlag === 'Y' &&
             this.admoRiskAssessmentCreateDetails?.poResidualSubmitFlag === 'N') {
            this.isBusinessOwner = true;
          }
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.loading = false;
      },
    });
  }

  get allRedisualAllYes(): boolean {
    return this.gridResidualList.length > 0 && this.gridResidualList.every((item: any) => item.residualFlag === 'Y');
  }

  public getAllcontrolType(): void {
    this.loading = true;
    this.admoService.getAllcontrolType().subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.controlTypeList = response?.result.filter(res => res.activeFlag != 'N');
          //this.controlTypeList = response?.result;
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }

  public addSumbitWorkflow(): void {
    let json = {
      assessmentId: this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId,
      aeRiskStage: "RESIDUAL_RISK"
    }
    this.isIAManagerDisabled = true;
    this.admoService.workFlowIAManager(json).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.router.navigate(["/side-navbar", "admo-perform-risk-assessment"]);
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal(response.result.statusAfter));
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.isIAManagerDisabled = false;
      },
    });
  }

  public inherentRiskFormControl(riskAssessmentId: any): void {

    const finalPayload = {
      isInherentView: true,
      ...riskAssessmentId
    };
    this.admoService.inherentRiskCreateDetails.next(finalPayload);
    this.isInherentFormControl = true;
    this.dialogBoxTitle = this.ewsNotificationService.getTranslatedMessageSplit(
      `admo.risk.assessment.perform.risk.inherent`,
      riskAssessmentId.aeRiskId
    );
  }

  public residualRiskFormControl(riskAssessmentId: any): void {
    console.log("residualRiskFormControl", riskAssessmentId);
    this.residualRiskFormGroup.patchValue({
      existingControls: riskAssessmentId.existingControl,
      supportDocumentLink: riskAssessmentId.existingControlAttachmentLink
    })
    this.residualRiskDetails = riskAssessmentId;
    this.isResidualFormControl = true;
 
    this.dialogResidualTitle = this.ewsNotificationService.getTranslatedMessageSplit(
      `admo.risk.assessment.perform.risk.residual`,
      riskAssessmentId.aeRiskId);
    if (this.residualRiskDetails.residualFlag === 'Y') {
      this.admoService.findByResidualRisk(this.residualRiskDetails.assessmentId, this.residualRiskDetails?.aeResidualId).subscribe({
        next: (responses) => {
          if (responses.status === "Success") {
            this.viewResidualList = responses.result;
            this.isSaveUpdate = false;
            if(this.admoRiskAssessmentCreateDetails.iaResidualSubmitFlag==='Y'){
              this.isEditInherentRisk= false;
            }else{
              this.isEditInherentRisk= true;
            }
          }
        },
        error: (err) => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        },
      });
    } else {
      this.isAddViewResidualRisk = true;
      this.saveUpdateText = "admo.master.management.save";
      this.isEditInherentRisk = false;
      this.isSaveUpdate = true;
    }
  }





  public cancelInherentRisk(): void {
    this.isInherentFormControl = false;
  }
  public evaluationControlist: number[] = this.generateEvaluationList(1, 10);
  public generateEvaluationList(start: number, end: number): number[] {
    return Array.from({ length: end - start + 1 }, (_, i) => (start + i));
  }

  private getEvaluation(value: number): string {
    if (value >= 1 && value <= 2) {
      return 'Excellent';
    } else if (value >= 3 && value <= 4) {
      return 'Good';
    } else if (value >= 5 && value <= 6) {
      return 'Fair';
    } else if (value >= 7 && value <= 8) {
      return 'Poor';
    } else if (value >= 9 && value <= 10) {
      return 'Unsatisfactory';
    }
  }

  // Method to determine adequacy
  public controlAdequacy: string;
   private getAdequacy(value: number): string {
    const adequacy = value >= 1 && value <= 4 ? 'Adequate' :
      value >= 5 && value <= 10 ? 'Inadequate' : '';
    if (adequacy) {
      this.controlAdequacy = adequacy;
      this.getRiskRatingClass(adequacy);
    }
    return adequacy;
  }


  public evaluationControls(event: number): void {
    const risk = this.residualRiskDetails?.inherentRiskRating;
    const isLowOrModerate = ['Low Risk', 'Moderate Risk'].includes(risk);
    const isExtremeOrSignificant = ['Extreme Risk', 'Significant Risk'].includes(risk);
    let final = '';
    if ([1, 2, 3, 4].includes(event)) {
      final = isExtremeOrSignificant ? 'Continuous Review' : isLowOrModerate ? 'No Major Concern' : '';
    } else if ([5, 6, 7, 8, 9, 10].includes(event)) {
      final = isExtremeOrSignificant ? 'Active Management' : isLowOrModerate ? 'Periodic Monitoring' : '';
    }
    this.riskLevel = final;
    this.getResidualRiskColorClass(final);
    this.residualRiskFormGroup.patchValue({
      controlRating: this.getEvaluation(event),
      residualRiskRating: this.getAdequacy(event),
      residualRiskMgmt: final,
    });
  }
  

  public riskLevel: string;
 
   getResidualRiskColorClass(risk: string): string {
    return this.utilityFile.getResidualRiskColorClass(risk);
  }


 getRiskRatingClass(risk: string): string {
    return this.utilityFile.getRiskRatingClass(risk);
  }


  public saveResidualRisk(): void {
    if (!this.residualRiskFormGroup.valid) {
      this.residualRiskFormGroup.markAllAsTouched();
      return;
    }
    let aeResidualSaveFlag = 'Y';
    const { aeRiskDetailId, aeRiskId, aeResidualId, assessmentId } = this.residualRiskDetails;
    const basePayload: any = { aeRiskDetailId, aeRiskId, aeResidualSaveFlag };
    const isUpdate = typeof aeResidualId === 'number';
    if (isUpdate) {
      basePayload.aeResidualId = aeResidualId;
    }
    const finalObject = { ...basePayload, ...this.residualRiskFormGroup.value };
    this.isSaveUpdateDisable = true;
    const request$ = isUpdate
      ? this.admoService.updateResidualRisk(assessmentId, aeResidualId, finalObject)
      : this.admoService.saveResidualRisk(assessmentId, finalObject);

    const successMessageKey = isUpdate
      ? 'admo.risk.assessment.perform.risk.residual.update'
      : 'admo.risk.assessment.perform.risk.residual.create';

    request$.subscribe({
      next: (response) => {
        if (response.status === 'Success') {
          this.getInherentRiskAll(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
          this.ewsNotificationService.showNotification(
            this.ewsNotificationService.getLangVal(successMessageKey)
          );
          this.cancelResidualRisk();
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(
          this.ewsNotificationService.getLangVal(err.error.errorMsg)
        );
      },
    });
  }

  public cancelResidualRisk(): void {
    this.isResidualFormControl = false;
    this.isAddViewResidualRisk = false;
    this.isSaveUpdate = true;
    this.residualRiskFormGroup.reset();
    this.isSaveUpdateDisable = false;
    this.isEditInherentRisk = false;
    this.viewResidualList = null;
    this.controlAdequacy = '';
    this.riskLevel = '';
  }

  public editValue(): void {
    this.isEditInherentRisk = !this.isEditInherentRisk;
    this.isAddViewResidualRisk = !this.isAddViewResidualRisk;
    this.saveUpdateText = "admo.master.management.update";
    this.isSaveUpdate = true;
    this.loadResidualRiskEdit(this.viewResidualList);
  }

  loadResidualRiskEdit(response:any): void {
    this.residualRiskFormGroup.patchValue({
      existingControls: response?.existingControls,
      expectedControls: response?.expectedControls,
      controlType: response?.controlType,
      evaluationOfCurrentControls: parseInt(response?.evaluationOfCurrentControls),
      controlRating: response?.controlRating,
      residualRiskRating: response?.residualRiskRating,
      residualRiskMgmt: response?.residualRiskMgmt,
      auditRecommendation: response?.auditRecommendation,
     feedbackonControl: response?.feedbackonControl ?? '',
      supportDocumentLink: response?.supportDocumentLink ?? ''
    });
    this.riskLevel = response?.residualRiskMgmt;
    this.controlAdequacy = response?.residualRiskRating;
    this.getRiskRatingClass(this.controlAdequacy);
    this.getResidualRiskColorClass(this.riskLevel);
  }
}
