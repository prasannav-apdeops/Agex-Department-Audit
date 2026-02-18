import { Component, OnInit, ViewChild, HostListener, Input } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RiskContainment } from '../model/risk-assessment-control';
import { RiskAssessmentControlService } from '../service/risk-assessment.control.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { DatePipe } from '@angular/common';
import {  FileRestrictions, SuccessEvent, UploadComponent } from '@progress/kendo-angular-upload';
import { environment } from 'src/environments/environment';
import { saveAs } from '@progress/kendo-file-saver';

@Component({
  selector: 'grc-risk-containment-status',
  templateUrl: './risk-containment-status.component.html',
  styleUrls: ['./risk-containment-status.component.scss'],
  providers: [DatePipe]

})
export class RiskContainmentStatusComponent implements OnInit {

  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public RiskContainmentForm: UntypedFormGroup;
  public formGroup: UntypedFormGroup;
  public riskContainment: RiskContainment;
  public hasWriteAccess: boolean = false;
  public editable: boolean = false;
  public viewPage: boolean = false;
  public isClosed = false;
  public isCompletedOn = true;
  public completedOnDate: Date;
  public isNextDueDate = false;
  public isSubmissionBtn = true;
  public saveBtn = true;
  @Input() riskJson: any;

  // file Upload
  public uploadFile: Array<any>;
  @ViewChild('upload') uploadComponent: UploadComponent;
  public uploadSaveUrl: string = `${environment.assetRegister}/itrisk/status/attachment/new`;
  public uploadRemoveUrl: string;
  public fileCount = 0;
  public data: any = {
    files: [],
  };
  public uploadedFiles: any;
  public showFileDiv: boolean = false;
  public isSubmitForApproval = false;
  public isSubmittedApproval = false;

  public addEditStatus: any = 'itrisk.management.common.save'
  public itriskId: any;
  public isDisabledSave = false;
  public riskStatusList: any = [
    { riskStatusId: "101", riskStatusName: "Open", riskStatusDesc: "Open" },
    { riskStatusId: "102", riskStatusName: "Closed", riskStatusDesc: "Closed" },
    { riskStatusId: "103", riskStatusName: "In Progress", riskStatusDesc: "In Progress" },
  ];

  public assessmentFrequenctList: any = [
    {
      assessmentFrequencyId: "101", assessmentFrequency: "Quarterly",
      assessmentFrequencyDesc: "Quarterly", assessmentFrequencyOrder: "1"
    },
    {
      assessmentFrequencyId: "102", assessmentFrequency: "Half Yearly",
      assessmentFrequencyDesc: "Half Yearly", assessmentFrequencyOrder: "2"
    },
    {
      assessmentFrequencyId: "103", assessmentFrequency: "Annual",
      assessmentFrequencyDesc: "Annual", assessmentFrequencyOrder: "3"
    },
  ];
  public isApprove = true;
  public isPeriodicFlow = false;
  public riskContaintmentStatusHistory: any;
  public isPerviousResponseStatus = false;
  public periodicParams: string;
  public isPreviousApprove = false;

  constructor(private fb: UntypedFormBuilder,
    private riskAssessmentService: RiskAssessmentControlService,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute,
    public datepipe: DatePipe,
    private router: Router

  ) {
    this.activatedRoute.queryParams.subscribe((params: any) => {
      if (params.approve === 'true' ) {
        this.isApprove = false;
        this.viewPage = true;
        this.isPreviousApprove = true;
      } else if ( params.controleffectiveness === 'true') {
        this.isApprove = false;
        this.isPreviousApprove = false;
        this.viewPage = true;
      }else if (params.periodicrisk === 'true') {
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
      console.log(this.riskJson)
      this.isSubmittedApproval = this.riskJson.approvalInitStatus === "Rejected" ? true : false
      this.getRiskContainmentStatusParticular(this.itriskId);
    }
    this.createForm();
    if (this.isPeriodicFlow ||this.isPreviousApprove && this.riskJson.periodicAssessmentFlag ==='Y' ) {
      this.getRiskContaintmentStatusHistory(this.itriskId);
    }
    this.hasWritePermission();
  }


  public getUploadRecord() {
    this.riskAssessmentService.getAttachments(this.itriskId).subscribe(
      res => {
        this.isDelete = false;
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

  public createForm() {
    this.RiskContainmentForm = this.fb.group({
      contingencyPlan: new UntypedFormControl(null),
      riskStatus: new UntypedFormControl(null, Validators.required),
      assessmentFrequency: new UntypedFormControl(null),
      assessmentCompletedOn: new UntypedFormControl(null),
      nextAssessment: new UntypedFormControl(null),
      remarks: new UntypedFormControl(null),
      contingencyPlansDeadline: new UntypedFormControl(null),
      contingencyPlanStatus: new UntypedFormControl(null),
    });
  }

  public changeStatus(event) {
    if (event === 'Closed') {
      this.isClosed = false;
      this.resetFormControl();
    } else {
      this.isClosed = true;
      this.resetFormControl();
      this.setAssementFrequencyError();
    }
  }

  public resetFormControl(): void {
    this.RiskContainmentForm.controls['assessmentCompletedOn'].reset();
    this.RiskContainmentForm.controls['assessmentFrequency'].reset();
    this.RiskContainmentForm.controls['nextAssessment'].reset();
    this.RiskContainmentForm.setErrors({ 'invalid': false })
  }

  public changeFrequency(event) {
    this.RiskContainmentForm.controls['assessmentCompletedOn'].reset();
    this.RiskContainmentForm.controls['nextAssessment'].reset();
  }
  public disabledDates = (date: Date): boolean => {
    const yesterday = (d => new Date(d.setDate(d.getDate() - 1)))(new Date);
    return (date.getTime() < yesterday.getTime());
  };

  public hasWritePermission() {
    let roles = ["ROLE_CRA_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public liklyhoodChange(eve) {
    this.RiskContainmentForm.controls['impact'].reset();
    this.RiskContainmentForm.controls.riskScore.setValue(null);

  }

  public impactChange(eve) {
    let val1 = this.RiskContainmentForm.get('liklyhood').value;
    let val2 = this.RiskContainmentForm.get('impact').value;
    let val3 = val1 * val2
    this.RiskContainmentForm.controls.riskScore.setValue(val3);
  }

  public completedOnChange(): void {
    if ('Quarterly' === this.RiskContainmentForm.value.assessmentFrequency) {
      this.completedOnDate = new Date(this.RiskContainmentForm.value.assessmentCompletedOn);
      this.completedOnDate.setDate(this.completedOnDate.getDate() + 90);
    } else if ('Half Yearly' === this.RiskContainmentForm.value.assessmentFrequency) {
      this.completedOnDate = new Date(this.RiskContainmentForm.value.assessmentCompletedOn);
      this.completedOnDate.setDate(this.completedOnDate.getDate() + 183);
    } else {
      this.completedOnDate = new Date(this.RiskContainmentForm.value.assessmentCompletedOn);
      this.completedOnDate.setDate(this.completedOnDate.getDate() + 365);
    }
    this.RiskContainmentForm.controls['nextAssessment'].setValue(new Date(this.completedOnDate));
  }

  public nextDueDateChange(eve: any): void {
    const completedOn = this.RiskContainmentForm.get('assessmentCompletedOn')?.value;
    const completedOnDate = new Date(completedOn);
    const nextDueDate = new Date(eve);
    if (completedOnDate >= nextDueDate) {
      this.isNextDueDate = true;
      this.isSubmissionBtn = true;
    } else if (completedOn == '') {
      this.isSubmissionBtn = true;
    } else {
      this.isSubmissionBtn = false;
      this.isNextDueDate = false;
    }
  }




  addRiskStatusControl(): void {
    let RiskContainmentForm = this.RiskContainmentForm.value;
    if ((RiskContainmentForm.riskStatus == null || RiskContainmentForm.riskStatus != 'Closed')) {
      this.setAssementFrequencyError();
    }
    if (this.RiskContainmentForm.valid || RiskContainmentForm.riskStatus == 'Closed') {
      if (this.addEditStatus == 'itrisk.management.common.save') {
        let riskContainment: RiskContainment = new RiskContainment();
        riskContainment.itriskId = this.itriskId;
        riskContainment.contingencyPlan = RiskContainmentForm.contingencyPlan;
        riskContainment.assessmentCompletedOn = this.datepipe.transform(RiskContainmentForm.assessmentCompletedOn, 'dd-MM-yyyy');
        riskContainment.nextAssessment = this.datepipe.transform(RiskContainmentForm.nextAssessment, 'dd-MM-yyyy');
        riskContainment.assessmentFrequency = RiskContainmentForm.assessmentFrequency;
        riskContainment.remarks = RiskContainmentForm.remarks;
        riskContainment.riskStatus = RiskContainmentForm.riskStatus;
        riskContainment.contingencyPlansDeadline = RiskContainmentForm.contingencyPlansDeadline;
        riskContainment.contingencyPlanStatus = RiskContainmentForm.contingencyPlanStatus;
        riskContainment.periodicAssessmentFlag = 'N';
        this.isDisabledSave = true;
        this.riskAssessmentService.addRiskContainmentStatus(riskContainment).subscribe((res: any) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.Containment.create'));
          this.getRiskContainmentStatusParticular(this.itriskId)
          this.isDisabledSave = false;
        }, err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.Containment.error'));
          this.isDisabledSave = false;
        },
          () => {
            this.createDocument()
            this.router.navigate(["/side-navbar", "create-risk-assessment-control"]);
          }
        );
      }
      else if (this.addEditStatus == 'itrisk.management.common.edit') {
        this.setValuesToFields(this.riskContainmentStatus);
        this.viewPage = false;
        this.isCancelBtn = true;
        this.isSubmittedApproval = false;
        this.addEditStatus = 'itrisk.management.risk.register.tab.risk.analysis.edit';
      } else if (this.addEditStatus == 'itrisk.management.risk.register.tab.risk.analysis.edit') {

        let riskStatusModify: RiskContainment = new RiskContainment();
        riskStatusModify.itriskId = this.itriskId;
        riskStatusModify.contingencyPlan = RiskContainmentForm.contingencyPlan;
        riskStatusModify.assessmentCompletedOn = this.datepipe.transform(RiskContainmentForm.assessmentCompletedOn, 'dd-MM-yyyy');
        riskStatusModify.nextAssessment = this.datepipe.transform(RiskContainmentForm.nextAssessment, 'dd-MM-yyyy');
        riskStatusModify.assessmentFrequency = RiskContainmentForm.assessmentFrequency;
        riskStatusModify.remarks = RiskContainmentForm.remarks;
        riskStatusModify.riskStatus = RiskContainmentForm.riskStatus;
        riskStatusModify.statusId = this.riskContainmentStatus.statusId;
        riskStatusModify.contingencyPlansDeadline = RiskContainmentForm.contingencyPlansDeadline;
        riskStatusModify.contingencyPlanStatus = RiskContainmentForm.contingencyPlanStatus;
        this.isDisabledSave = true;
        this.riskAssessmentService.updateRiskContainmentStatus(riskStatusModify).subscribe((res: any) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.Containment.update'));
          this.getRiskContainmentStatusParticular(this.itriskId);
          if (this.periodicParams === 'true') {
            this.getRiskContaintmentStatusHistory(this.itriskId);
          }
        }, err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.Containment.error.update'));
        },
          () => {
            this.createDocument()
            // this.router.navigate(["/side-navbar", "create-risk-assessment-control"]);
          });
      }
    } else {
      this.RiskContainmentForm.markAllAsTouched();
    }
  }
  public setAssementFrequencyError(): void {
    let RiskContainmentForm = this.RiskContainmentForm.value;
    if (RiskContainmentForm.riskStatus == null) {
      this.isClosed = false;
      return
    }
    this.RiskContainmentForm.get('assessmentFrequency').setValidators([Validators.required]);
    this.RiskContainmentForm.get('assessmentFrequency').updateValueAndValidity();
    this.RiskContainmentForm.get('assessmentCompletedOn').setValidators([Validators.required]);
    this.RiskContainmentForm.get('assessmentCompletedOn').updateValueAndValidity();
    this.RiskContainmentForm.get('nextAssessment').setValidators([Validators.required]);
    this.RiskContainmentForm.get('nextAssessment').updateValueAndValidity();
    this.isClosed = true;
  }
  public riskContainmentStatus: any;
  public isCancelBtn = false;
  public getRiskContainmentStatusParticular(itriskId: any) {
    this.riskAssessmentService.getRiskContainmentStatusParticular(itriskId).subscribe(res => {
      if (res.result) {
        this.riskContainmentStatus = res.result
        this.isDisabledSave = false;
        this.addEditStatus = 'itrisk.management.common.edit';
        this.setValuesToFields(res.result);
        this.viewPage = true;
        this.isCancelBtn = false;
        this.saveBtn = (this.riskJson?.approvalInitStatus !== "Rejected" && this.riskContainmentStatus.riskStatus == 'Closed') ? false :
          (this.riskJson.approvalInitStatus === "Rejected" && this.riskContainmentStatus.riskStatus == 'Closed') ? true : true;
        this.isSubmittedApproval = this.riskJson.approvalInitStatus === "Rejected" ? true : false
        this.riskAssessmentService.getAttachments(this.itriskId).subscribe(
          res => {
            let getfiles = res.result;
            this.uploadedFiles = getfiles;
            if (this.uploadedFiles.length > 0) {
              this.showFileDiv = true
            } else {
              this.showFileDiv = false
            }
          });
      }
    }, err => {

    });
  }
  public setValuesToFields(riskStatusObj: RiskContainment): void {
    this.RiskContainmentForm.controls['contingencyPlan'].setValue(riskStatusObj.contingencyPlan);
    this.RiskContainmentForm.controls['contingencyPlansDeadline'].setValue(riskStatusObj.contingencyPlansDeadline);
    this.RiskContainmentForm.controls['contingencyPlanStatus'].setValue(riskStatusObj.contingencyPlanStatus);
    this.RiskContainmentForm.controls['riskStatus'].setValue(riskStatusObj.riskStatus);
    this.RiskContainmentForm.controls['assessmentFrequency'].setValue(riskStatusObj.assessmentFrequency);
    const completedOn = riskStatusObj.assessmentCompletedOn == null ? '' : riskStatusObj.assessmentCompletedOn == '' ? '' : new Date(riskStatusObj.assessmentCompletedOn.split("-").reverse().join("-"));
    this.RiskContainmentForm.controls['assessmentCompletedOn'].setValue(completedOn);
    const nextAssessment = riskStatusObj.nextAssessment == null ? '' : riskStatusObj.nextAssessment == '' ? '' : new Date(riskStatusObj.nextAssessment.split("-").reverse().join("-"));
    this.RiskContainmentForm.controls['nextAssessment'].setValue(nextAssessment);
    const remarks = riskStatusObj?.remarks == undefined ? '' : riskStatusObj?.remarks;
    this.RiskContainmentForm.controls['remarks'].setValue(remarks);
    this.isClosed = riskStatusObj.riskStatus == 'Closed' ? false : true;
  }


  public canceContainment(): void {
    this.isDisabledSave = true;
    this.getRiskContainmentStatusParticular(this.itriskId);
    if (this.periodicParams === 'true') {
      this.isPeriodicFlow = true;
      this.isApprove = false;
    }
  }

  // File Upload Code

  public createDocument() {
    this.uploadComponent.uploadFiles();
  }

  public isDelete = false;

  public deleteFile(e) {
    this.isDelete = true;
    this.riskAssessmentService.deleteAttachment(e.docId).subscribe(
      res => {
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.filedeletedsuccessfully'));
        this.getUploadRecord()

      });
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

  public downloadFile(file) {
    this.riskAssessmentService.getDownloadAttachments(file.docId).subscribe(
      res => {
        const dataURI = `data:${res.result.docType};base64,${res.result.supportDoc}`;
        saveAs(dataURI, res.result.docName);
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
    //this.router.navigate(["/side-navbar", "view-audit-planning-grid"]);
  }

  public onUploadEvent(e) {
    this.fileCount = 0;
    e.headers.set('Accept', 'multipart/form-data')
    e.data = {
      refId: this.itriskId
    };
    this.getUploadRecord();
  }

  myRestrictions: FileRestrictions = {
    maxFileSize: 4194304,
  };


  public submitForApproval(): void {
    let json = {
      itRiskUniqueId: this.riskJson.itriskUniqueId,
      itRiskId: this.riskJson.itriskId,
      remarks: 'Submit for Approval'
    }
    this.isSubmitForApproval = true;
    this.riskAssessmentService.submitForApproval(json).subscribe(
      res => {
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.assessment.submission'));
        this.isSubmitForApproval = false;
        this.router.navigate(["/side-navbar", "create-risk-assessment-control"]);
      }, error => {
        this.isSubmitForApproval = false;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.assessment.submission.error'));
      });
  }


  public getRiskContaintmentStatusHistory(itriskId: any) {
    this.riskAssessmentService.getRiskContaintmentStatusHistory(itriskId).subscribe(res => {
      console.log('test,res', res)
      if (res.result.length > 0) {
        this.riskContaintmentStatusHistory = res.result[0];
        this.isPerviousResponseStatus = true;
        this.isApprove = false;
        this.isPeriodicFlow = this.isPreviousApprove ? false : true;


      }
    }, err => {
    });
  }


  public addAssess():void{
    this.isApprove = true;
    this.isPeriodicFlow = false;
    this.isCancelBtn = true;
    this.viewPage = false;
    this.addEditStatus = 'itrisk.management.risk.register.tab.risk.analysis.edit'
  }

}
