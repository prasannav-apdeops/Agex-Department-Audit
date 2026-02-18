import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { RcmService } from 'src/app/audit-management/audit-execute/audit-management-basic/service/rcm-service.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { DialogCloseResult, DialogContentBase, DialogRef, DialogService } from '@progress/kendo-angular-dialog';
import { ApprovalRejectCommonComponent } from 'src/app/audit-management/audit-execute/audit-management-basic/approval-reject-common/approval-reject-common.component';
import { AuditReportService } from '../../service/audit-report.service';


@Component({
  selector: 'grc-add-findings-form',
  templateUrl: './add-findings-form.component.html',
  styleUrls: ['./add-findings-form.component.scss']
})
export class AddFindingsFormComponent implements OnInit {
  riskForm!: FormGroup;


  controlClassification: Array<{ text: String, value: String }> = [
    { text: 'Control Inadequacy', value: 'Control Inadequacy' },
    { text: 'Control Ineffectiveness', value: 'Control Ineffectiveness' },
    { text: 'Non-Compliance', value: 'Non-Compliance' },
    { text: 'Good practices deviation', value: 'Good practices deviation' }
  ];
  rating: Array<{ text: String, value: String }> = [
    { text: 'Low', value: 'Low' },
    { text: 'Medium', value: 'Medium' },
    { text: 'High', value: 'High' }
  ];


  impact: any;
  likelihood: any;
  ratingSum: Number;

  @Input() info: any;
  @Input() inherentRiskAssessment: any=[];
  @Input() rcmId: any;
  @Input() aeId: any;
  @Input() fy: any;

  status: any;
  readonly: boolean = false;
  approvalCmd: boolean = false;
  compString: any;

  @Input() roleChecker: boolean = false;
  // @Input() inherentRiskAssessment:any=[]
  @Output() statusCheck = new EventEmitter();
  @Output() heightStatus = new EventEmitter();
  @Input() roleApprover:  boolean = false;
  @Input() roleAuditee:  boolean = false;

  public findingResults: any;
  public findingInfo: any[] = [];

  public minGridHeight = "250px";
  public minGridHeight1 = "80px";
  public isEditable : boolean = false;
  public minDate: Date = new Date();
  public findingsTabStatus: any;

  constructor(private fb: FormBuilder, private rcmService: RcmService, private auditReportService: AuditReportService, 
    public dialog : DialogRef,
    private ewsNotificationService: EwsNotificationService) {
      this.findingsTabStatus = this.auditReportService?.dataItem?.status;
      this.riskForm = this.fb.group({
        id: new FormControl(''),
        findingTitle: new FormControl('',Validators.required),
        findingDescription: new FormControl('',Validators.required),
        rootCause: new FormControl('',Validators.required),
        controlClassification: new FormControl('',Validators.required),
        recommendation: new FormControl('',Validators.required),
        findingRating: new FormControl('',Validators.required),
        deadline: new FormControl('',Validators.required),
        isActive: new FormControl('Y',Validators.required),
        targetDate: new FormControl(''),
        agreedActionPlan: new FormControl(''),
        sharePointLink: new FormControl('')
      });
  }
  

  ngOnInit(): void {
    this.compString = this.info.compString;
    if(this.roleChecker){
      this.readonly=this.roleChecker
    } 
    // if(this.roleAuditee){
    //   // this.readonly=this.roleApprover;

    // } else {
      if(//this.info.findingsAvailable != undefined && 
        this.info.findingsAvailable) {
        this.auditReportService.viewFindingByObs(this.info.observationIds[0]).subscribe( (res: any) => {
          this.findingResults = res.result;
          this.findingInfo = [res.result?.findingDetails];
          this.setForm(res.result?.findingDetails);
        })
      }
    // }
    // if (this.inherentRiskAssessment!=undefined && this.inherentRiskAssessment['id']) {
    //   // this.setForm()
    //   this.status = this.inherentRiskAssessment['status'];
    //   if(!this.roleChecker){
    //   this.readonly=this.status=='SUBMITTED_FOR_REVIEW' ||this.status=='APPROVED'?true:false;
    //   }
    //   this.rcmService.loadIRA(this.inherentRiskAssessment['id']).subscribe((res:any)=>{
    //     this.inherentRiskAssessment=res.result;
    //     this.setForm()
    //   })
      // this.checkReadOnly();

    // } else{
    //   this.inherentRiskAssessment=[]
    // }
  }
  setForm(res: any) {
    this.riskForm.controls['id'].setValue(res.id)
    this.riskForm.controls['findingTitle'].setValue(res.findingTitle);
    this.riskForm.controls['findingDescription'].setValue(res.findingDescription);
    this.riskForm.controls['rootCause'].setValue(res.rootCause)
    this.riskForm.controls['controlClassification'].setValue(res.controlClassification);
    this.riskForm.controls['recommendation'].setValue(res.recommendation)
    this.riskForm.controls['findingRating'].setValue(res.findingRating);
    this.riskForm.controls['deadline'].setValue(new Date(res.deadline));
    // this.riskForm.controls['sharePointLink'].setValue(res.sharePointLink)
    // this.riskForm.controls['agreedActionPlan'].setValue(res.agreedActionPlan);
    if(res.sharePointLink) {
      this.riskForm.controls['sharePointLink'].setValue(res.sharePointLink);
    } else {
      this.riskForm.controls['sharePointLink'].setValue(null);
    }
    if(res.agreedActionPlan) {
      this.riskForm.controls['agreedActionPlan'].setValue(res.agreedActionPlan);
    } else {
      this.riskForm.controls['agreedActionPlan'].setValue(null);
    }
    if(res.targetDate) {
      this.riskForm.controls['targetDate'].setValue(new Date(res.targetDate));
    } else {
      this.riskForm.controls['targetDate'].setValue(null);
    }
  }

  onEdit() {
    this.isEditable = true;
  }



  onCancel(): void {
    this.riskForm.reset();
    this.isEditable = false;
  }



  calc(event) {
    if (this.riskForm.value['impact'] && this.riskForm.value['likelihood']) {
      console.log(this.riskForm.value['impact']);
      console.log(this.riskForm.value['likelihood']);
      let imptVal = this.riskForm.value['impact'].split('-');
      let likelihood = this.riskForm.value['likelihood'].split('-');
      let ratingSum = parseInt(imptVal[0]) + parseInt(likelihood);
      this.riskForm.controls['ratingSum'].setValue(ratingSum);
      if (ratingSum <= 5) {
        this.riskForm.controls['riskRating'].setValue('Low Risk');
      } else if (ratingSum == 6) {
        this.riskForm.controls['riskRating'].setValue('Moderate Risk');
      } else if (ratingSum == 7) {
        this.riskForm.controls['riskRating'].setValue('Significant Risk');
      } else if (ratingSum >= 8) {
        this.riskForm.controls['riskRating'].setValue('Extreme Risk');
      }
    }
  }
  onSave() {
    if(this.riskForm.valid){
      let payload = {
        riskDetails: this.info.riskDetails,
        observationIds: this.info.observationIds,
        findingDetails: 
          {
            "findingTitle": this.riskForm.value.findingTitle,
            "findingDescription": this.riskForm.value.findingDescription,
            "findingRating": this.riskForm.value.findingRating,
            "controlClassification": this.riskForm.value.controlClassification,
            "rootCause": this.riskForm.value.rootCause,
            "recommendation": this.riskForm.value.recommendation,
            "deadline": this.riskForm.value.deadline,
            "isActive": "Y",
            "agreedActionPlan": this.riskForm.value.agreedActionPlan,
            "sharePointLink": this.riskForm.value.sharePointLink,
            "targetDate": this.riskForm.value.targetDate
          }
      };
      this.auditReportService.saveFindingByObs(payload).subscribe((res:any)=>{
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.rcm.ira.save.success.msg'));
        this.dialog.close("Success")
        })
      } else{
          this.ewsNotificationService.showErrorNotification("Please fill all the fields")
      }
  }
  onUpdate(){
    if(this.riskForm.valid){
      let payload = {
        id: this.findingResults.id,
        riskDetails: this.info.riskDetails,
        observationIds: this.info.observationIds,
        findingDetails: 
          {
            "id": this.riskForm.value.id,
            "findingTitle": this.riskForm.value.findingTitle,
            "findingDescription": this.riskForm.value.findingDescription,
            "findingRating": this.riskForm.value.findingRating,
            "controlClassification": this.riskForm.value.controlClassification,
            "rootCause": this.riskForm.value.rootCause,
            "recommendation": this.riskForm.value.recommendation,
            "deadline": this.riskForm.value.deadline,
            "isActive": "Y",
            "agreedActionPlan": this.riskForm.value.agreedActionPlan,
            "sharePointLink": this.riskForm.value.sharePointLink,
            "targetDate": this.riskForm.value.targetDate,
          }
      };
      this.auditReportService.updateFindingByObs(payload).subscribe((res:any)=>{
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.rcm.ira.save.success.msg'));
        this.dialog.close("Success")
      })
    } else{
        this.ewsNotificationService.showErrorNotification("Please fill all the fields")
      }
    }

  getFileName(url: string): string {
    return url?.split('/').pop() || '';
  }

  onFileSelected(event: any): void {
  //   const file = event.target.files[0];
  //   if (file) {
  //     // In real case, upload file and replace link
  //     dataItem.sharePointLink = URL.createObjectURL(file);
  //   }
  // }
    const file = event.target.files[0];
    if (file) {
      this.riskForm.get('sharePointLink')?.setValue(file.name);
    }
  }
}