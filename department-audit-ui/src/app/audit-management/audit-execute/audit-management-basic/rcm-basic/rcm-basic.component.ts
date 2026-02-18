import { Component, OnInit, AfterViewInit, ViewChild, ElementRef, Input } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RcmService } from '../service/rcm-service.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { InherentRiskAssessmentComponent } from '../inherent-risk-assessment/inherent-risk-assessment.component';
import { JwtHelperService } from '@auth0/angular-jwt';

@Component({
  selector: 'grc-rcm-basic',
  templateUrl: './rcm-basic.component.html',
  styleUrls: ['./rcm-basic.component.scss']
})
export class RcmBasicComponent implements OnInit, AfterViewInit {
  @ViewChild(InherentRiskAssessmentComponent) inherentRiskAssessmentComponent!: InherentRiskAssessmentComponent;
  @ViewChild('contentContainer',{ read: ElementRef }) contentContainer!: ElementRef;
  @ViewChild('stepperContainer', { read: ElementRef }) stepperContainer!: ElementRef;
  @Input() individualAuditPlanSrno = 17;
  @Input() masterAuditPlanSrno = 301;
  @Input() aeId: any;
  @Input() fy: any;
  @Input() auditData:any;
  currentStep = 0;
  userName: any;
  userId: any;
  preparedBy: any;
  reviewedBy: any;
  preparedByVal: any;
  reviewedByVal: any;
  inherentRiskAssessment : any
readyStatus:boolean=false  
  preparedByList: Array<{ userId: string, userName: string }> = [];
  isLinear: boolean = true;
  isSaved: boolean = true;
  rcmId: any;
  
  steps: Array<{}> = [{
    label: 'Risk Details',statusCall:'inherentRiskAssessment'
  },{
    label: 'Inherent Risk Assessment',statusCall:'inherentRiskAssessment'
  }, {
    label: 'Control Assessment',statusCall:'controlAssessment'
  }, {
    label: 'Audit Program',statusCall:'auditProgram'
  }, {
    label: 'Workpaper Section',statusCall:'workPaperSection'
  },{
    label: 'Observation',statusCall:'observation'
  }, {
    label: 'Residual Risk',statusCall:'residualRisk'
  }]
  roleChecker: boolean=false;
  risk_dtl_grid_label_show={
    'rd':true,
    'ira':true,
    'ca':false,
    'ap':false,
    'ws':false,
    'os':false,
    'rr':false
  }
  roleApprover: boolean=false;
checkLoadChildren: any = [ 'inherentRiskAssessment', 'controlAssessment',
      'auditProgram',  'workPaperSection', 'observation','residualRisk' ]
  roleAuditee: boolean;
  constructor(private http: HttpClient, private rcmService: RcmService, private ewsNotificationService: EwsNotificationService) { }

  ngOnInit(): void {
    this.userName = sessionStorage.getItem("username");
    this.userId = sessionStorage.getItem("userid");

    this.preparedByList = [
      { userId: this.userId, userName: this.userName }
    ];

    this.preparedBy = this.preparedByList[0];
 
    // this.aeId ='AE001';
    // this.fy='2029';
    this.loadStepStatus();
    this.getChecker_Maker();
    this.getrcmDetails();
  }
    loadStepStatus(){
    this.rcmService.loadRiskDetails('rr', this.individualAuditPlanSrno).subscribe((res: any) => {
      console.log(this.summarizeStatus(res));
    })  
    }
    summarizeStatus(arr) {
      let array_indivual_status:any={};
      this.checkLoadChildren.forEach((ele:any)=>{
        let status=[]
     arr.map(item => {
      if(item[ele] && item[ele]['status']){
        status.push(item[ele]['status'])
      } else{
        status.push('Pending')
      }

        
    });
    array_indivual_status[ele]=status
    
    })
    console.log(array_indivual_status)
    let iraAllApproved=true;
    let rrAllApproved=true;
    array_indivual_status['inherentRiskAssessment'].forEach(ele=>{if(ele!="APPROVED"){
      iraAllApproved=false;
    }})
    array_indivual_status['auditProgram'].forEach(ele=>{if(ele!="APPROVED"){
      rrAllApproved=false;
    }})
    if(rrAllApproved &&  iraAllApproved
       && array_indivual_status['inherentRiskAssessment'].length==array_indivual_status['auditProgram'].length){
      this.isLinear=false
    }
    for(let key in array_indivual_status){
      console.log(key)
      this.steps.map((item:any)=>{
        if(item['statusCall']==key){
             if (array_indivual_status[key].includes("DECLINED") || 
             array_indivual_status[key].includes("REJECTED") ||
              array_indivual_status[key].includes("DECLINED_AUDITING")){
              let rejectedCount = array_indivual_status[key].filter(status => (status === 'REJECTED'||status === 'DECLINED' || status=='DECLINED_AUDITING')).length;
              
              item['statusLabel']=rejectedCount+'/'+array_indivual_status[key].length+' Rejected'
            } else if(array_indivual_status[key].includes("SUBMITTED_FOR_REVIEW") || 
            array_indivual_status[key].includes("SUBMITTED_FOR_AUDITING_REVIEW")){
              item['statusLabel']='Awaiting Review'
            } else if (array_indivual_status[key].includes("PENDING_FOR_REVIEW")){
              item['statusLabel']='In Progress'
            } else if (array_indivual_status[key].includes("APPROVED")){
              let rejectedCount = array_indivual_status[key].filter(status => status === 'APPROVED').length;
              if(rejectedCount===array_indivual_status[key].length){
                item['statusLabel']='Approved'
              }else{
                item['statusLabel']='Completed'
              }
            } else if (array_indivual_status[key].includes("COMPLETED")){
              let rejectedCount = array_indivual_status[key].filter(status => status === 'COMPLETED').length;
              if(rejectedCount===array_indivual_status[key].length){
                item['statusLabel']='Completed'
                }else{
                item['statusLabel']='Pending'
              }
            } else{
              item['statusLabel']="Pending"
            }

        }
      })
    }
    // console.log(this.steps)
    this.readyStatus=false;
    this.readyStatus=true;
    // })
}
  getChecker_Maker(){
    let helper = new JwtHelperService();
    let token = sessionStorage.getItem('oauth-access-token');
    const tokenPayload = helper.decodeToken(token);
    let roles = tokenPayload.authorities;
   if(roles.includes('ROLE_RCM_W_CHECKER_ERM')){
    this.roleChecker=true;
   }
   
   if(roles.includes('ROLE_RCM_W_APPROVER_ERM')){
    this.roleApprover=true;
   }
       if(roles.includes('ROLE_RCM_R_AUDITEE_ERM')){
          this.roleAuditee=true;
          this.stepsArrange();
          // this.selectedTabIndex=1;
      }

  }
  stepsArrange(){
    this.steps=[{
    label: 'Observation',statusCall:'observation'
  }]
  this.currentStep=5;
    this.risk_dtl_grid_label_show={
    'rd':true,
    'ira':true,
    'ca':true,
    'ap':true,
    'ws':true,
    'os':true,
    'rr':false
  }
  }

  onStepChange(index: number): void {
    this.currentStep = index;
    Object.entries(this.risk_dtl_grid_label_show).forEach(([key, value], lindex) => {
      // console.log(`Index: ${index}, Key: ${key}`);
      if(index>=lindex){
        this.risk_dtl_grid_label_show[key]=true
      } else{
        this.risk_dtl_grid_label_show[key]=false
      }
    });
  }

  onSave(): void {
    console.log('save() method called');
    const payload = {
      preparedBy: sessionStorage.getItem("username"),
      reviewedBy: this.reviewedBy.userId,
      individualAuditPlanSrno: this.individualAuditPlanSrno,
      masterAuditPlanSrno: this.masterAuditPlanSrno
    }
    this.rcmService.saveRcmDetails(payload).subscribe(
      (res) => {
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.rcm.save.success.msg'));
        this.reviewedBy = res.result.reviewedBy;
        this.preparedBy = res.result.preparedBy;
        this.rcmId = res.result.id;
        this.isSaved = false;
        this.getrcmDetails();
        // this.reinitializeChild();
      },
      err => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.rcm.save.error.msg'));
      },
      () => {
      }
    );
  }

  getrcmDetails() {
    this.rcmService.getRcmDetails(this.individualAuditPlanSrno).subscribe(
      (res) => {
        this.reviewedBy = res.result.reviewedBy;
        this.preparedBy = res.result.preparedBy;
        this.rcmId = res.result.id;
        this.isSaved = false;
        this.inherentRiskAssessment = res.result.inherentRiskAssessment;
        if(res.result &&res.result.inherentRiskAssessment&& this.inherentRiskAssessment['status']=='COMPLETED'){
          // this.getHeightStatus('370');
        }
        console.log(this.inherentRiskAssessment)
        this.getStepperStatus(res.result);
      },
      err => {

      },
      () => {
          // this.reinitializeChild();
      }
    );
  }
  reInitializeStepperStatus(data){

  }
  getStepperStatus(resultData:any){
    let limit=0;
    this.steps.forEach((ele:any)=>{
      if(resultData[ele.statusCall] && resultData[ele.statusCall]['status']=='COMPLETED' ){
        ele.statusLabel='Completed';
        ele.disabled=false;
      }if(resultData[ele.statusCall] && resultData[ele.statusCall]['status']=='REJECTED' ){
        ele.statusLabel='Rejected';
        ele.disabled=false;
        limit++;
      } else if ( resultData[ele.statusCall] && resultData[ele.statusCall]['status']=='AWAITING_REVIEW'){
        ele.statusLabel='Awaiting Review';
        ele.disabled=false;
        limit++;
      }else if ( resultData[ele.statusCall] && resultData[ele.statusCall]['status']=='IN_PROGRESS'){
        ele.statusLabel='In Progress';
        ele.disabled=false;
        limit++;
      }else if (!resultData[ele.statusCall] && limit==0){
        ele.statusLabel='In Progress';
        ele.disabled=false;
        limit++;
      } else if (!resultData[ele.statusCall] && limit>0){
        ele.disabled=true;
      }
    })
// this.getHeightStatus();
  }
  ngAfterViewInit(): void {
    if (this.rcmId) {
      // this.reinitializeChild();
    }
   
  }


  reinitializeChild(): void {
    
  }
  getHeightStatus(event?:any){
    const contentHeight = this.contentContainer.nativeElement.offsetHeight;
    console.log(contentHeight)
    this.stepperContainer.nativeElement.style.height = `${event}px`;
  }
  
  loadStatus(event){
    console.log(event)
    // this.getrcmDetails();
    if(event=='all disable'){
      this.steps.forEach((ele:any)=>{
        if(ele.label!='Risk Details')        {
          ele.disabled=true;
        }
      })
    }
this.loadStepStatus();
  }
}

