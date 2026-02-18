import { Component, OnInit, AfterViewInit, ViewChild, ElementRef, Input } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RcmService } from '../audit-execute/audit-management-basic/service/rcm-service.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { InherentRiskAssessmentComponent } from '../audit-execute/audit-management-basic/inherent-risk-assessment/inherent-risk-assessment.component';
import { JwtHelperService } from '@auth0/angular-jwt';
import { AuditReportService } from './service/audit-report.service';

@Component({
  selector: 'grc-audit-reports',
  templateUrl: './audit-reports.component.html',
  styleUrls: ['./audit-reports.component.scss']
})
export class AuditReportsComponent implements OnInit {
  @ViewChild(InherentRiskAssessmentComponent) inherentRiskAssessmentComponent!: InherentRiskAssessmentComponent;
  @ViewChild('contentContainer',{ read: ElementRef }) contentContainer!: ElementRef;
  @ViewChild('stepperContainer', { read: ElementRef }) stepperContainer!: ElementRef;
  @Input() individualAuditPlanSrno : any;
  @Input() masterAuditPlanSrno: any;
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
    label: 'Findings',statusCall:'findings'
  },{
    label: 'Draft Report',statusCall:'draftReport'
  }, {
    label: 'Closing Meeting',statusCall:'closingMeeting'
  }, {
    label: 'Management Comments',statusCall:'managementComments'
   }, {
    label: 'Final Report',statusCall:'finalReport'
  }, {
    label: 'Survey',statusCall:'surveyForm'
  }];

  roleChecker: boolean=false;
  
  roleApprover: boolean=false;
  checkLoadChildren: any = [ 'findings', 'draftReport', 'closingMeeting', 'managementComments', 'finalReport', 'surveyForm' ];
  roleAuditee: boolean;
  constructor(private http: HttpClient, private rcmService: RcmService, public auditReportService: AuditReportService, private ewsNotificationService: EwsNotificationService) { }

  ngOnInit(): void {
    this.userName = sessionStorage.getItem("username");
    this.userId = sessionStorage.getItem("userid");

    this.preparedByList = [
      { userId: this.userId, userName: this.userName }
    ];

    this.preparedBy = this.preparedByList[0];
 
    this.loadStepStatus();
    this.getChecker_Maker();
  }

  // loadStepStatus(){
  //   this.auditReportService.getAllTabStatus(this.individualAuditPlanSrno).subscribe((res: any) => {
  //     (this.summarizeStatus(res));
  //   })  
  // }

  loadStepStatus(): void {
    this.auditReportService.getAllTabStatus(this.individualAuditPlanSrno).subscribe({
      next: (res: any) => {
          this.summarizeStatus(res);
          // ADD THIS — Force Angular to update stepper UI
          this.steps = [...this.steps];
      },
      error: (err) => {
        console.error('Error loading statuses:', err);
        this.ewsNotificationService.showErrorNotification('Error loading tab statuses');
      }
    });
  }
  
  summarizeStatus(obj) {
    let array_indivual_status : any = {};
    this.checkLoadChildren.forEach((ele:any)=>{
      let status=[]
        if(obj[ele] && obj[ele]['status']){
          status.push(obj[ele]['status'])
        } else{
          status.push('Pending')
        }
        array_indivual_status[ele]=status;
      });
   
    for(let key in array_indivual_status){
      console.log(key)
      this.steps.map((item:any)=>{
        if(item['statusCall']==key){
            if(array_indivual_status[key].includes("DECLINED")) {
              item['statusLabel'] = 'Declined';
            } else if(array_indivual_status[key].includes("REJECTED")) {
              item['statusLabel'] = 'Rejected';
            } else if(array_indivual_status[key].includes("SUBMITTED_FOR_REVIEW")){
              item['statusLabel']='Awaiting Review'
            } else if(array_indivual_status[key].includes("SUBMITTED_FOR_AUDITING_REVIEW") || 
                      array_indivual_status[key].includes("SUBMITTED_FOR_AUDITEE_REVIEW")){
              item['statusLabel']='Awaiting Auditee Review'
            } else if (array_indivual_status[key].includes("PENDING_FOR_REVIEW")){
              item['statusLabel']='In Progress'
            } else if (array_indivual_status[key].includes("APPROVED")){
              let rejectedCount = array_indivual_status[key].filter(status => status === 'APPROVED').length;
              if(rejectedCount===array_indivual_status[key].length){
                item['statusLabel']='Approved'
              }else{
                item['statusLabel']='Completed'
              }
            } else if (array_indivual_status[key].includes("COMPLETED")) {
              let rejectedCount = array_indivual_status[key].filter(status => status === 'COMPLETED').length;
              if(rejectedCount===array_indivual_status[key].length){
                item['statusLabel']='Completed'
                } else{
                  item['statusLabel']='Pending'
              }
            } else if (array_indivual_status[key].includes("AUDITING_COMPLETED")) {
              item['statusLabel']='Awaiting Maker Review'
            } else if (array_indivual_status[key].includes("FINAL_PDF_GENERATED")) {
              item['statusLabel']='PDF Generated'
            }  else if (array_indivual_status[key].includes("FINAL_PDF_PUBLISHED") || array_indivual_status[key].includes("PUBLISHED")) {
              item['statusLabel']='Published'
            } else if (array_indivual_status[key].includes("PARTIALLY_SUBMITTED")) {
              item['statusLabel']='Partially Submitted'
            } else if (array_indivual_status[key].includes("SUBMITTED")) {
              item['statusLabel']='Submitted'
            } else {
              item['statusLabel']="Pending"
            }

        }
      });
      this.steps = [...this.steps];
    }
    
    this.readyStatus = false;
    this.readyStatus = true;
    this.setStepEnableRules(array_indivual_status);
  }

  // Enable steps only when previous is completed or approved
  setStepEnableRules(array_indivual_status: any) {
    this.steps.forEach((step: any, index: number) => {
      const key = step.statusCall;
      const statuses = array_indivual_status[key] || ['Pending'];
      step.disabled = true;

      if (index === 0) {
        step.disabled = false;
        return;
      }

      const prevStep: any = this.steps[index - 1];
      const prevStatuses = array_indivual_status[prevStep.statusCall] || ['Pending'];
      let prevCompletedOrApproved: any;
      if(['closingMeeting','managementComments'].includes(prevStep.statusCall) ) {
        prevCompletedOrApproved = prevStatuses.includes('APPROVED');
      } else {
        prevCompletedOrApproved = prevStatuses.includes('COMPLETED') || prevStatuses.includes('APPROVED') || prevStatuses.includes('FINAL_PDF_PUBLISHED');
      }

      if (prevCompletedOrApproved) {
        step.disabled = false;
      }
    });
    this.steps = [...this.steps];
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
      // this.stepsArrange();
    }

  }
  stepsArrange(){
    this.steps=[{
        label: 'Findings',statusCall:'findings'
      }, {
        label: 'Draft Report',statusCall:'draftReport'
      }, {
        label: 'Closing Meeting',statusCall:'closingMeeting'
    }];
  }

  onStepChange(index: number): void {
    this.currentStep = index;
  }

  getHeightStatus(event?:any){
    const contentHeight = this.contentContainer.nativeElement.offsetHeight;
    console.log(contentHeight)
    this.stepperContainer.nativeElement.style.height = `${event}px`;
  }
  
  loadStatus(event){
    console.log(event)
    if(event=='all disable'){
      this.steps.forEach((ele:any)=>{
        if(ele.label!='Findings')        {
          ele.disabled=true;
        }
      })
    }
    this.loadStepStatus();
  }

}

