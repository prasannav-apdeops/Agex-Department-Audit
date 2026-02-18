import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { RcmService } from '../service/rcm-service.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { DialogCloseResult, DialogContentBase, DialogRef, DialogService } from '@progress/kendo-angular-dialog';
import { ApprovalRejectCommonComponent } from '../approval-reject-common/approval-reject-common.component';


@Component({
  selector: 'grc-inherent-risk-assessment',
  templateUrl: './inherent-risk-assessment.component.html',
  styleUrls: ['./inherent-risk-assessment.component.scss']
})
export class InherentRiskAssessmentComponent implements OnInit {
  riskForm!: FormGroup;


  impacts: Array<{ text: String, value: String }> = [
    { text: '1-Rare', value: '1-Rare' },
    { text: '2-Unlikely', value: '2-Unlikely' },
    { text: '3-Possible', value: '3-Possible' },
    { text: '4-Likely', value: '4-Likely' },
    { text: '5-Almost Certain', value: '5-Almost Certain' }
  ];
  likelihoods: Array<{ text: String, value: String }> = [
    { text: '1-Insignificant', value: '1-Insignificant' },
    { text: '2-Minor', value: '2-Minor' },
    { text: '3-Moderate', value: '3-Moderate' },
    { text: '4-Significant', value: '4-Significant' },
    { text: '5-Catastrophic', value: '5-Catastrophic' }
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
  approvalCmd: boolean = false

  @Input() roleChecker: boolean = false;
  // @Input() inherentRiskAssessment:any=[]
  @Output() statusCheck = new EventEmitter();
  @Output() heightStatus = new EventEmitter();
  @Input() roleApprover:  boolean = false;

  constructor(private fb: FormBuilder, private rcmService: RcmService,
    //  public dialog: DialogRef,
    public dialog : DialogRef,
    private ewsNotificationService: EwsNotificationService) {
    // super(dialog);

    this.riskForm = this.fb.group({
      id: new FormControl(''),
      impact: new FormControl('',Validators.required),
      likelihood: new FormControl('',Validators.required),
      ratingSum: new FormControl('',Validators.required),
      riskRating: new FormControl('',Validators.required),
    });
  }
  
  ngOnChanges() {
    console.log(this.rcmId)
   
    // this.getIherentRiskAssessmentDetails(this.inherentRiskAssessment, this.rcmId, this.aeId, this.fy)
  }
  ngAfterViewInit() {

  }

  ngOnInit(): void {
    console.log(this.rcmId)
    if(this.roleChecker){
    this.readonly=this.roleChecker
    } 
    if(this.roleApprover){
      this.readonly=this.roleApprover
    }
    if (this.inherentRiskAssessment!=undefined && this.inherentRiskAssessment['id']) {
      // this.setForm()
      this.status = this.inherentRiskAssessment['status'];
      if(!this.roleChecker){
      this.readonly=this.status=='SUBMITTED_FOR_REVIEW' ||this.status=='APPROVED'?true:false;
      }
      this.rcmService.loadIRA(this.inherentRiskAssessment['id']).subscribe((res:any)=>{
        this.inherentRiskAssessment=res.result;
        this.setForm()
      })
      // this.checkReadOnly();

    } else{
      this.inherentRiskAssessment=[]
    }
  }
  setForm() {
    this.riskForm.controls['id'].setValue(this.inherentRiskAssessment.id)
    this.riskForm.controls['impact'].setValue(this.inherentRiskAssessment.impact);
    this.riskForm.controls['likelihood'].setValue(this.inherentRiskAssessment.likelihood);
    if (this.inherentRiskAssessment.ratingSum) {
      this.riskForm.controls['ratingSum'].setValue(this.inherentRiskAssessment.ratingSum);
    } else {
      this.riskForm.controls['ratingSum'].setValue('');
    }
    if (this.inherentRiskAssessment.riskRating) {
      this.riskForm.controls['riskRating'].setValue(this.inherentRiskAssessment.riskRating);
    } else {
      this.riskForm.controls['riskRating'].setValue('');
    }


  }




  onCancel(): void {
    this.riskForm.reset();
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
    let data={ 
      "impact":this.riskForm.value['impact'],
      "likelihood":this.riskForm.value['likelihood'],
      "ratingSum":this.riskForm.value['ratingSum'],
      "riskRating":this.riskForm.value['riskRating']
  }
  if(this.riskForm.valid){
this.rcmService.saveIRA(this.rcmId,data).subscribe((res:any)=>{
  this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.rcm.ira.save.success.msg'));
this.dialog.close("Success")
})
  } else{
    this.ewsNotificationService.showErrorNotification("Please fill all the fields")
  }
  }
  onUpdate(){
    let data={ 
      "id":this.riskForm.value['id'],
      "impact":this.riskForm.value['impact'],
      "likelihood":this.riskForm.value['likelihood'],
      "ratingSum":this.riskForm.value['ratingSum'],
      "riskRating":this.riskForm.value['riskRating']
  }
  if(this.riskForm.valid){
this.rcmService.saveIRA(this.rcmId,data).subscribe((res:any)=>{
  this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.rcm.ira.save.success.msg'));
this.dialog.close("Success")
})
} else{
    this.ewsNotificationService.showErrorNotification("Please fill all the fields")
  }
  }
}