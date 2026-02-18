import { Component, OnInit, ViewChild, HostListener, Input } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RiskAnalysisAndClassification } from '../model/risk-assessment-control';
import { RiskAssessmentControlService } from '../service/risk-assessment.control.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { DatePipe } from '@angular/common';
import { FileRestrictions, SuccessEvent, UploadComponent } from '@progress/kendo-angular-upload';
import { environment } from 'src/environments/environment';
import { saveAs } from '@progress/kendo-file-saver';
@Component({
  selector: 'grc-risk-analysis-and-classification',
  templateUrl: './risk-analysis-and-classification.component.html',
  styleUrls: ['./risk-analysis-and-classification.component.scss'],
  providers: [DatePipe]
})
export class RiskAnalysisAndClassificationComponent implements OnInit {

  createFormGroup = (dataItem: any) => new UntypedFormGroup({
    'controlId': new UntypedFormControl(dataItem.controlId),
    'mitigationControl': new UntypedFormControl(dataItem.mitigationControl, Validators.required),
    'partiesResponsible': new UntypedFormControl(dataItem.partiesResponsible, Validators.required),
    'remarks': new UntypedFormControl(dataItem.remarks),
    'status': new UntypedFormControl(null),
    'riskAnalysisClassificationId': new UntypedFormControl(dataItem.riskAnalysisClassificationId),
    'controlTestingEffectivenessId': new UntypedFormControl(dataItem.controlTestingEffectivenessId),
  });
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public riskAnalysisClassification: UntypedFormGroup;
  public controlEffectiveForm: UntypedFormGroup;
  public formGroup: UntypedFormGroup;
  public hasWriteAccess: boolean = false;
  public editable: boolean = false;
  public viewPage: boolean = false;
  public saveBtn = true;
  public isControlResponse = false;
  public controlResponseForm: UntypedFormGroup;
  public controlResponseDetails: any;
  public riskAnalysisAndClassification = new RiskAnalysisAndClassification();
  public residualRiskClassValue;
  public isControlRiskResponse = false;
  public controlRiskReposneDetails: any;
  public showFileDiv: boolean = false;
  public uploadedFiles: any;
  @Input() riskJson: any;

  public addEditStatus: any = 'itrisk.management.common.save'
  public itriskId: any;
  public isDisabledSave = false;
  public riskMitigation: any;
  public residualRiskRating: string;
  public inherentRiskLevel: string;
  public riskControlEffectiveness: any;
  private editedRowIndex: number;
  public gridDataReduce: any = [];
  public isActionPlan = false;
  public pageSize = 10;
  public maxGridWidth: any;
  public isAddResponse = true;
  public gridJson: any;
  public gridJsonIndex: any;
  public controlDetails: any;
  public isViewTreatment = false;
  public isApprove = true;
  public minGridHeight = "70px";
  public isResumeControl = false;
  public isContorlEffectiveAssessBtn = false;
  public contorlEffectiveAssessDetails: any;
  public isControlEffectiveInformation = false;
  public isPeriodicFlow = false;
  public riskAnalysisClassificationHistory: any;
  public isPerviousResponseClassification = false;
  public periodicParams: string;
  public isPreviousApprove = false;

  constructor(private fb: UntypedFormBuilder,
    private riskAssessmentService: RiskAssessmentControlService,
    private ewsNotificationService: EwsNotificationService,
    public datepipe: DatePipe,
    private activatedRoute: ActivatedRoute,
  ) {
    this.activatedRoute.queryParams.subscribe((params: any) => {
      if (params.approve === 'true') {
        this.isApprove = false;
        this.viewPage = true;
        this.isViewTreatment = true;
        this.isPreviousApprove = true;
      } else if (params.controleffectiveness === 'true') {
        this.isApprove = false;
        this.viewPage = true;
        this.isViewTreatment = true;
        this.isContorlEffectiveAssessBtn = true;
      } else if (params.resumeassessment === 'ResumeControl') {
        this.isResumeControl = true;
      } else if (params.periodicrisk === 'true') {
        this.isPeriodicFlow = true;
        this.periodicParams = params.periodicrisk;
        this.isApprove = true;

      }
    });
  }

  ngOnInit(): void {

    this.itriskId = this.riskJson?.itriskId;
    this.addEditStatus = 'itrisk.management.common.save';
    if (this.riskJson) {
      this.getAnalysisClassificationID(this.itriskId)
    }
    this.createForm();
    this.getScreenSize();
    this.getClassificationDropdown();
    this.getRiskQuantification();
    if (this.isPeriodicFlow ||this.isPreviousApprove && this.riskJson.periodicAssessmentFlag ==='Y' ) {
      this.getRiskAnalysisClassficationHistory(this.itriskId);
    }
    this.hasWritePermission();
  };


  public createForm() {
    this.riskAnalysisClassification = this.fb.group({
      riskMitigation: new UntypedFormControl(null, Validators.required),
      riskControlEffectiveness: new UntypedFormControl(null, Validators.required),
      // residualRiskRating: new FormControl(null, Validators.required),
      responseToResidualRisk: new UntypedFormControl(null),
      additonalControlRequired: new UntypedFormControl(null),
      deadlineForImplementation: new UntypedFormControl(null),
      controlTestingEffectiveness: new UntypedFormControl(null),
    });
  }
  @HostListener('window:resize', ['$event'])
  public getScreenSize() {
    let width = window.innerWidth;
    this.maxGridWidth = width - 130 + "px";
  }


  tableFormLoad(): void {
    this.formGroup = this.createFormGroup({
      'controlId': '',
      'mitigationControl': '',
      'partiesResponsible': '',
      'remarks': '',
      'status': '',
      'controlTestingEffectivenessId': '',
      'riskAnalysisClassificationId': ''
    });
  }


  public addHandler({ sender }) {
    this.closeEditor(sender);
    this.tableFormLoad();
    sender.addRow(this.formGroup);
    this.isAddResponse = false;
  }
  public editHandler({ sender, rowIndex, dataItem }) {
    this.closeEditor(sender);
    this.formGroup = this.createFormGroup(dataItem);
    this.editedRowIndex = rowIndex;
    sender.editRow(rowIndex, this.formGroup);
  }
  public cancelHandler({ sender, rowIndex }) {
    this.closeEditor(sender, rowIndex);
  }

  private closeEditor(grid, rowIndex = this.editedRowIndex) {
    this.gridJson = grid;
    this.gridJsonIndex = rowIndex;
    grid?.closeRow(rowIndex);
    this.editedRowIndex = undefined;
    this.formGroup = undefined;
  }


  public saveHandler({ sender, rowIndex, formGroup, isNew }): void {
    const item = formGroup.value;
    if (isNew) {
      this.gridDataReduce?.push(item);
      this.saveControlNew(item);

    } else {
      this.gridDataReduce[rowIndex] = item;
      this.saveControlNew(item);
    }
    sender.closeRow(rowIndex);
  }

  public removeHandler({ rowIndex, dataItem }): void {
    this.getControlDelete(dataItem);
    this.gridDataReduce.splice(rowIndex, 1);
  }

  public riskAnalysisAdd(): void {
    if (this.riskAnalysisClassification.valid) {
      let riskAnalysisForm = this.riskAnalysisClassification.value
      if (this.addEditStatus == 'itrisk.management.common.save') {
        let riskAnalysis: RiskAnalysisAndClassification = new RiskAnalysisAndClassification();
        riskAnalysis.itriskId = this.itriskId;
        riskAnalysis.riskMitigation = riskAnalysisForm.riskMitigation;
        riskAnalysis.riskControlEffectiveness = riskAnalysisForm.riskControlEffectiveness;
        riskAnalysis.residualRiskRating = this.residualRiskRating;
        riskAnalysis.residualRiskClass = this.residualRiskClassValue;
        riskAnalysis.responseToResidualRisk = riskAnalysisForm.responseToResidualRisk;
        riskAnalysis.additonalControlRequired = riskAnalysisForm.additonalControlRequired;
        //riskAnalysis.deadlineForImplementation = riskAnalysisForm.deadlineForImplementation;
        riskAnalysis.deadlineForImplementation = this.datepipe.transform(riskAnalysisForm.deadlineForImplementation, 'dd-MM-yyyy');
        this.isActionPlan = true;
        this.closeEditor(this.gridJson, this.gridJsonIndex);
        this.riskAssessmentService.addRiskAnalysisClassification(riskAnalysis).subscribe((response: any) => {
          this.getAnalysisClassificationID(this.itriskId)
          this.analysisClassificationDetails = response.result;
          this.tabChange();
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.analysis.created'));
        }, err => {
          this.isActionPlan = false;
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.analysis.created.error'));
        })
      } else if (this.addEditStatus == 'itrisk.management.common.edit') {
        this.setValuesToFields(this.analysisClassificationDetails);
        this.viewPage = false;
        this.isCancelBtn = true;
        this.addEditStatus = 'itrisk.management.risk.register.tab.risk.analysis.edit';
        if (this.isResumeControl && this.addEditStatus == 'itrisk.management.risk.register.tab.risk.analysis.edit') {
          this.isViewTreatment = false;
        } else if (!this.isResumeControl && this.addEditStatus == 'itrisk.management.risk.register.tab.risk.analysis.edit') {
          this.isViewTreatment = false;
          this.isAddResponse = true;
        } else {
          this.isViewTreatment = true;
        }
      } else if (this.addEditStatus == 'itrisk.management.risk.register.tab.risk.analysis.edit') {
        let riskAnalysis: RiskAnalysisAndClassification = new RiskAnalysisAndClassification();
        riskAnalysis.itriskId = this.itriskId;
        riskAnalysis.riskMitigation = riskAnalysisForm.riskMitigation;
        riskAnalysis.riskControlEffectiveness = riskAnalysisForm.riskControlEffectiveness;
        riskAnalysis.residualRiskRating = this.residualRiskRating;
        riskAnalysis.residualRiskClass = this.residualRiskClassValue;
        riskAnalysis.responseToResidualRisk = riskAnalysisForm.responseToResidualRisk;
        riskAnalysis.additonalControlRequired = riskAnalysisForm.additonalControlRequired;
        //riskAnalysis.deadlineForImplementation = riskAnalysisForm.deadlineForImplementation;
        riskAnalysis.deadlineForImplementation = this.datepipe.transform(riskAnalysisForm.deadlineForImplementation, 'dd-MM-yyyy');
        riskAnalysis.riskAnalysisClassificationId = this.analysisClassificationDetails.riskAnalysisClassificationId;
        this.isActionPlan = true
        this.closeEditor(this.gridJson, this.gridJsonIndex);
        if (this.gridDataReduce?.length > 0) {
          this.saveControlNew(this.gridDataReduce[0]);
        }
        this.riskAssessmentService.updateRiskAnalysisClassification(riskAnalysis).subscribe((response: any) => {
          this.getAnalysisClassificationID(this.itriskId);
          this.analysisClassificationDetails = response.result;
          this.tabChange();
          if (this.periodicParams === 'true') {
            this.getRiskAnalysisClassficationHistory(this.itriskId);
            // this.getHistoryControlEffectiveness(this.analysisClassificationDetails.riskAnalysisClassificationId);
          }
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.analysis.updated'));
          this.isActionPlan = false;
        }, err => {
          this.isActionPlan = false;
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.analysis.error.update'));
        })
      }
    } else {
      this.riskAnalysisClassification.markAllAsTouched();

    }

  }
  public tabChange(): void {
    let json: any = {
      tab: 'Risk Containment'
    }
    this.riskAssessmentService.tabActive.next(json);
  }

  public isCancelBtn = false;
  public analysisClassificationDetails: any;
  public isControlEffectiveTesting = false;
  getAnalysisClassificationID(itRiskID: number): void {
    this.riskAssessmentService.getAnalysisClassificationID(itRiskID).subscribe((response: any) => {
      this.addEditStatus = 'itrisk.management.common.edit';
      if (this.isResumeControl && this.addEditStatus == 'itrisk.management.common.edit') {
        this.isViewTreatment = true;
      }
      this.viewPage = true;
      this.isCancelBtn = false;
      this.analysisClassificationDetails = response.result;
      this.setValuesToFields(response.result);
      this.tabChange();
      this.isActionPlan = false;
      if (this.analysisClassificationDetails) {
        this.isControlEffectiveTesting = true;
        this.gridDataReduce = response.result.controlTestingEffectiveness;
      } else {
        this.isControlEffectiveTesting = false;
      }
      this.loadControlTestingResponse(this.analysisClassificationDetails.riskAnalysisClassificationId);


      if (this.periodicParams === 'true') {
        this.isPeriodicFlow = true;
      }

    }, err => {

    })
  }

  public setValuesToFields(riskAnalysis: RiskAnalysisAndClassification): void {
    this.riskAnalysisClassification.controls['riskMitigation'].setValue(riskAnalysis?.riskMitigation);
    this.riskAnalysisClassification.controls['riskControlEffectiveness'].setValue(riskAnalysis?.riskControlEffectiveness);
    this.residualRiskRating = riskAnalysis?.residualRiskRating;
    this.residualRiskClassValue = riskAnalysis?.residualRiskClass;
    this.riskAnalysisClassification.controls['responseToResidualRisk'].setValue(riskAnalysis?.responseToResidualRisk);
    this.riskAnalysisClassification.controls['additonalControlRequired'].setValue(riskAnalysis?.additonalControlRequired);
    // const completedOn = riskAnalysis.deadlineForImplementation == null ? '' : riskAnalysis.deadlineForImplementation == '' ? '' : new Date(riskAnalysis.deadlineForImplementation);
    const completedOn = this.parseDate(riskAnalysis?.deadlineForImplementation);
    this.riskAnalysisClassification.controls['deadlineForImplementation'].setValue(completedOn);
    const additional = riskAnalysis.additonalControlRequired == undefined ? '' : riskAnalysis.additonalControlRequired == '' ? '' : riskAnalysis.additonalControlRequired;
    this.riskAnalysisClassification.controls['additonalControlRequired'].setValue(additional);
    this.isActionPlan = this.addEditStatus == 'itrisk.management.common.edit' ? false : true;

  }


  private parseDate(dateString: string | null | undefined): Date | null {
    if (!dateString) return null;
    const [day, month, year] = dateString.split('-').map(Number);
    return day && month && year ? new Date(year, month - 1, day) : null;
  }

  public cancel(): void {
    this.isActionPlan = true;
    this.closeEditor(this.gridJson, this.gridJsonIndex);
    this.getAnalysisClassificationID(this.itriskId);
    if (this.periodicParams === 'true') {
      this.isPeriodicFlow = true;
      this.isApprove = false;
    }
  }


  public getRiskQuantification(): void {
    this.riskAssessmentService.getRiskQuantificationParticular(this.itriskId).subscribe((response: any) => {
      this.inherentRiskLevel = response.result.inherentRiskLevel;

    }, err => {
    })
  }
  public getClassificationDropdown(): void {
    this.riskAssessmentService.getClassificationDropdown().subscribe((response: any) => {
      this.riskMitigation = response.result.riskMitigation;
      this.riskControlEffectiveness = response.result.riskControlEffectiveness;
    }, err => {
    })
  }


  public riskControl(riskRating: any) {
    if ((this.inherentRiskLevel == 'High' && riskRating == 'Effective') ||
      (this.inherentRiskLevel == 'Medium High' && riskRating == 'Effective') ||
      (this.inherentRiskLevel == 'Medium High' && riskRating == 'Largely Effective') ||
      (this.inherentRiskLevel == 'Medium' && riskRating == 'Largely Effective') ||
      (this.inherentRiskLevel == 'Medium' && riskRating == 'Partially Effective') ||
      (this.inherentRiskLevel == 'Low' && riskRating == 'Partially Effective')
    ) {
      this.residualRiskRating = 'Medium';
      this.residualRiskClassValue = 2;
    } else if ((this.inherentRiskLevel == 'High' && riskRating == 'Largely Effective') ||
      (this.inherentRiskLevel == 'Medium High' && riskRating == 'Partially Effective') ||
      (this.inherentRiskLevel == 'Medium' && riskRating == 'In-Effective') ||
      (this.inherentRiskLevel == 'Low' && riskRating == 'In-Effective')
    ) {
      this.residualRiskRating = 'Medium High';
      this.residualRiskClassValue = 3;
    }
    else if ((this.inherentRiskLevel == 'High' && riskRating == 'Partially Effective') ||
      (this.inherentRiskLevel == 'High' && riskRating == 'In-Effective') ||
      (this.inherentRiskLevel == 'Medium High' && riskRating == 'In-Effective')
    ) {
      this.residualRiskRating = 'High';
      this.residualRiskClassValue = 4;
    }
    else if ((this.inherentRiskLevel == 'Medium' && riskRating == 'Effective') ||
      (this.inherentRiskLevel == 'Low' && riskRating == 'Largely Effective') ||
      (this.inherentRiskLevel == 'Low' && riskRating == 'Effective')
    ) {
      this.residualRiskRating = 'Low';
      this.residualRiskClassValue = 1;
    }
  }

  public saveControlNew(controlDetails): void {
    let filter = this.gridDataReduce?.find((o: any) => o.controlId == controlDetails.controlId);
    this.isViewTreatment = true;
    let json: any = {
      riskAnalysisClassificationId: this.analysisClassificationDetails.riskAnalysisClassificationId,
      itriskId: this.analysisClassificationDetails.itriskId,
      mitigationControl: controlDetails.mitigationControl,
      partiesResponsible: controlDetails.partiesResponsible,
      remarks: controlDetails.remarks,
      status: controlDetails.status == null ? 'New' : controlDetails.status,
    }
    if (controlDetails.controlTestingEffectivenessId) {
      let finalJson = {
        controlTestingEffectivenessId: filter?.controlTestingEffectivenessId,
      }
      const finalObject = Object.assign({}, json, finalJson);
      this.riskAssessmentService.updateControlNew(finalObject).subscribe((response: any) => {
        this.isViewTreatment = false;
        this.getAnalysisClassificationID(this.itriskId);
        if (this.periodicParams === 'true') {
          this.getHistoryControlEffectiveness(controlDetails.riskAnalysisClassificationId);
        }
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.control.updated'));
      }, err => {
        this.isViewTreatment = false;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.response.update.analysis.error'));
      }
      )
    } else {
      this.riskAssessmentService.saveControlNew(json).subscribe((response: any) => {
        this.isViewTreatment = false;
        this.getAnalysisClassificationID(this.itriskId);
        if (this.periodicParams === 'true') {
          this.getHistoryControlEffectiveness(this.analysisClassificationDetails.riskAnalysisClassificationId);
        }
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.control.created'));
      }, err => {
        this.isViewTreatment = false;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.response.update.analysis.error'));
      })
    }
  }



  // public getControlFindByID(id: any): void {
  //   this.riskAssessmentService.getControlFindByID(id).subscribe((response: any) => {
  //     this.gridDataReduce = response.result;
  //   }, err => {
  //   })
  // }


  public getControlDelete(id: any): void {
    this.isViewTreatment = true;
    let filter = this.gridDataReduce.find((o: any) => o.controlId == id.controlId);
    let json = {
      controlTestingEffectivenessId: filter.controlTestingEffectivenessId,
      itriskId: filter.itriskId,
    }
    this.riskAssessmentService.getControlDelete(json).subscribe((response: any) => {
      this.getAnalysisClassificationID(this.itriskId);
      if (this.periodicParams === 'true') {
        this.getHistoryControlEffectiveness(filter.riskAnalysisClassificationId);
      }
      this.isViewTreatment = false;
      this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.control.removed'));
    }, err => {
      this.isViewTreatment = false;
      this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('Error while removed control'));
    })
  }


  public viewControlDetails(data: any): void {
    if (data.mitigationControl) {
      this.isControlResponse = true;
      this.controlResponseDetails = data;
      this.loadControlResponseForm();

    }
  }

  public loadControlResponseForm(): void {
    this.controlResponseForm = this.fb.group({
      remarks: new UntypedFormControl(null, Validators.required),
    });
  }

  public cancelPopup(): void {
    this.loadControlResponseForm();
    this.isControlResponse = false;
    this.controlResponseDetails = null;
  }

  public isControlRiskResponseDiabled = false;
  public saveControlResponse(): void {
    this.isControlRiskResponseDiabled = true;
    let json: any = {
      riskAnalysisClassificationId: this.controlResponseDetails.riskAnalysisClassificationId,
      itriskId: this.controlResponseDetails.itriskId,
      controlId: this.controlResponseDetails.controlId,
      controlRemarks: this.controlResponseForm.value.remarks
    }
    this.riskAssessmentService.riskResponseUpdate(json).subscribe((response: any) => {

      this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.analysis.comments'));
      this.loadControlTestingResponse(this.controlResponseDetails.riskAnalysisClassificationId);
      this.cancelPopup();
    }, err => {
      this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.response.comments.error'));
    })
  }



  public loadControlTestingResponse(riskAnalysisClassificationId: any): void {
    this.isControlRiskResponse = false;
    this.riskAssessmentService.getControlResponse(riskAnalysisClassificationId).subscribe((response: any) => {
      if (response.result.length > 0) {
        this.isControlRiskResponse = true;
        this.isControlRiskResponseDiabled = false;
        this.controlRiskReposneDetails = response.result;
      }
    }, err => {
    })
    // this.riskAssessmentService.getControlResponses(riskAnalysisClassificationId).subscribe((response: any) => {
    // }, err => {
    // })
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
  public hasWritePermission() {
    let roles = ["ROLE_CRA_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }


  public assessControlEffectiveness(data: any): void {
    this.contorlEffectiveAssessDetails = data;
    this.isControlEffectiveInformation = true;
    this.showFileDiv = false;
    this.saveUpdateBtn = 'itrisk.management.common.save';
    this.loadControlEffectiveForm();
  }

  public cancelControlPopup(): void {
    this.isControlEffectiveInformation = false;
    this.isControlEffectiveView = true;
    this.contorlEffectiveAssessDetails = null;
    this.isSaveUpdateBtn = false;
  }

  public loadControlEffectiveForm(): void {
    this.controlEffectiveForm = this.fb.group({
      documentExamined: new UntypedFormControl(null),
      controlEffectiveness: new UntypedFormControl(null, Validators.required),
      reason: new UntypedFormControl(null),
    });
  }

  public saveUpdateBtn = 'itrisk.management.common.save';
  public isSaveUpdateBtn = false;
  public saveControlEffectivess(typeBtn: any): void {
    if (this.controlEffectiveForm.valid) {
      let form = this.controlEffectiveForm.value;
      this.isSaveUpdateBtn = true;
      if (this.saveUpdateBtn == 'itrisk.management.common.save') {
        let json = {
          "controlEvaluationId": this.riskJson?.controlEvaluationId,
          "controlTestingEffectivenessId": this.contorlEffectiveAssessDetails?.controlTestingEffectivenessId,
          "itriskId": this.contorlEffectiveAssessDetails?.itriskId,
          "documentExamined": form.documentExamined,
          "controlEffectiveness": form.controlEffectiveness,
          "reason": form.reason,
        }
        this.createDocument();
        this.riskAssessmentService.evaludationControlSave(json).subscribe((response: any) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.control.effective.save'));
          this.getAnalysisClassificationID(this.riskJson?.itriskId)
        }, err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.control.effective.error'));
        },
          () => {
            this.cancelControlPopup();
          })
      } else if (this.saveUpdateBtn == 'policy.management.common.edit') {
        this.isControlEffectiveView = true;
        this.isSaveUpdateBtn = false;
        this.saveUpdateBtn = 'itrisk.management.common.update'
      }
      else {
        let json = {
          controlEvaluationId: this.riskJson?.controlEvaluationId,
          controlTestingEffectivenessId: this.contorlEffectiveAssessDetails?.controlTestingEffectivenessId,
          itriskId: this.contorlEffectiveAssessDetails?.itriskId,
          documentExamined: form.documentExamined,
          controlEffectiveness: form.controlEffectiveness,
          reason: form.reason,
          evaluationStatusId: this.contorlEffectiveAssessDetails?.evaluationStatusId,
        }
        this.createDocument();
        this.riskAssessmentService.evaludationControlUpdate(json).subscribe((response: any) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.control.effective.updated'));
          this.cancelControlPopup();
        }, err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.control.effective.error.updated'));
        },
          () => {
          })
      }

    } else {
      this.controlEffectiveForm.markAllAsTouched();
    }
  }


  public isControlEffectiveView = true;
  public controlTestingEffectivenessId: any;

  public assessControlEffectivenessView(data: any): void {
    this.contorlEffectiveAssessDetails = null;
    this.riskAssessmentService.getEvaludationControl(data.controlTestingEffectivenessId,this.itriskId).subscribe((response: any) => {
      if (response.status === 'Success') {
        this.isControlEffectiveView = false;
        this.isControlEffectiveInformation = true;
        this.saveUpdateBtn = 'policy.management.common.edit';
        this.loadControlEffectiveForm();
        this.controlTestingEffectivenessId = data.controlTestingEffectivenessId;
        this.getUploadRecord(data.controlTestingEffectivenessId)
        this.contorlEffectiveAssessDetails = response.result;
        this.controlEffectiveForm.patchValue({
          documentExamined: this.contorlEffectiveAssessDetails.documentExamined,
          controlEffectiveness: this.contorlEffectiveAssessDetails.controlEffectiveness,
          reason: this.contorlEffectiveAssessDetails.reason,
        });
      }
    }, err => {
    })
  }

  public createDocument() {
    this.uploadComponent.uploadFiles();
  }

  uploadFiletoServer() {
    this.uploadComponent.uploadFiles();
  }
  public clearFiles(upload) {
    this.fileCount = 0;
    upload.clearFiles();
  }
  public onSelectEvent(e) {
    this.fileCount += 1;
  }

  public onRemoveEvent(e, upload) {
    if (this.fileCount > 0) {
      this.fileCount -= 1;
    }
  }

  public isDownload = false;
  public downloadFile(file) {
    this.isDownload = true;
    this.riskAssessmentService.getDownloadEvalutation(file.docId).subscribe(
      res => {
        const dataURI = `data:${res.result.docType};base64,${res.result.supportDoc}`;
        saveAs(dataURI, res.result.docName);
        this.isDownload = false;
      }, err => {
        this.isDownload = false;
      });
  }

  public isDelete = false;

  public deleteFile(e) {
    this.isDelete = true;
    this.riskAssessmentService.getDeleteEvalutation(e.docId).subscribe(
      res => {
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.filedeletedsuccessfully'));
        this.getUploadRecord(this.controlTestingEffectivenessId)
        this.isDelete = false;
      }, err => {
        this.isDelete = false;
      });
  }


  public successEventHandler(e: SuccessEvent) {
    console.log('The ' + e.response + ' was successful!');
    if (e.response.status == 200) {
      this.ewsNotificationService.showNotification(e.response.body.result);
    } else {
      this.ewsNotificationService.showNotification(e.response.body.result);
    }
  }

  public onFileUploadError(evenr) {
    this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.itrisk.assessment.errorwhilecreatingassessmentfiles'));
  }

  public onFileUploadSuccess(event) {
    this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.itrisk.assessment.auditiscreated'));
    this.cancelControlPopup();
  }

  public uploadFile: Array<any>;
  @ViewChild('upload') uploadComponent: UploadComponent;
  public uploadSaveUrl: string = `${environment.assetRegister}/evalutaion/status/attachment/new`;
  public uploadRemoveUrl: string;
  public fileCount = 0;

  public onUploadEvent(e) {
    this.fileCount = 0;
    e.headers.set('Accept', 'multipart/form-data')
    e.data = {
      refId: this.contorlEffectiveAssessDetails?.controlTestingEffectivenessId
    };
  }

  myRestrictions: FileRestrictions = {
    maxFileSize: 4194304,
  };


  public getUploadRecord(controlTestingEffectivenessId) {
    this.riskAssessmentService.getAttachmentsEvalutation(controlTestingEffectivenessId).subscribe(
      res => {
        this.uploadedFiles = res.result;
        let objectLenght = Object.keys(this.uploadedFiles).length;
        if (objectLenght > 0) {
          this.showFileDiv = true
        } else {
          this.showFileDiv = false
        }
      },
      err => {
        if (err.status == 412) {
          this.showFileDiv = false
        }
      });
  }

  public getRiskAnalysisClassficationHistory(itriskId: any) {
    this.riskAssessmentService.getRiskAnalysisClassficationHistory(itriskId).subscribe(res => {
      if (res.result.length > 0) {
        this.riskAnalysisClassificationHistory = res.result[0];
        this.isPerviousResponseClassification = true;
        this.isApprove = false;
        this.isPeriodicFlow = true;
        this.isCOntrolEffectivenessHistory = true;
        this.isViewTreatment = false;
        this.isPeriodicFlow = this.isPreviousApprove ? false : true;
        if (this.isPeriodicFlow ||this.isPreviousApprove && this.riskJson.periodicAssessmentFlag ==='Y') {
          this.getHistoryControlEffectiveness(this.riskAnalysisClassificationHistory.riskAnalysisClassificationId);
        }
      }
    }, err => {
      if (err.error.status == 'Failed') {
        this.isViewTreatment = true;
      }
    });

  }

  public isCOntrolEffectivenessHistory = false;
  public controlEffectivenessHistoryList: any;
  public getHistoryControlEffectiveness(riskAnalysisClassificationId: number): void {
    this.riskAssessmentService.getRiskAnalysisClassficationControlHistory(riskAnalysisClassificationId).subscribe(res => {
      if (res.result.length > 0) {
        this.isCOntrolEffectivenessHistory = true;
        this.controlEffectivenessHistoryList = res.result;
        if(this.isPreviousApprove && this.riskJson.periodicAssessmentFlag ==='Y' ){
          this.isViewTreatment = true;
        }

      }
    }, err => {
    });
  }


  public addAssess(): void {
    this.isApprove = true;
    this.isPeriodicFlow = false;
    this.isCancelBtn = true;
    this.viewPage = false;
    this.addEditStatus = 'itrisk.management.risk.register.tab.risk.analysis.edit'
  }

}
