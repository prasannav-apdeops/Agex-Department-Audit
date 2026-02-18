import { Component, ComponentRef, EventEmitter, HostListener, Input, Output, SimpleChanges } from '@angular/core';
import { DialogCloseResult, DialogRef, DialogService } from '@progress/kendo-angular-dialog';
import { InherentRiskAssessmentComponent } from '../inherent-risk-assessment/inherent-risk-assessment.component';
import { ControlAssessmentComponent } from '../control-assessment/control-assessment.component';
import { AuditPgmComponent } from '../audit-pgm/audit-pgm.component';
import { WorkpaperSectionComponent } from '../workpaper-section/workpaper-section.component';
import { RcmService } from '../service/rcm-service.service';
import { ApprovalRejectCommonComponent } from '../approval-reject-common/approval-reject-common.component';
import { RowArgs } from '@progress/kendo-angular-grid';
import { ObservationEntryComponent } from '../observation-entry/observation-entry.component';
import { JwtHelperService } from '@auth0/angular-jwt';
import { ResidualRiskRatingComponent } from '../residual-risk-rating/residual-risk-rating.component';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';

@Component({
  selector: 'grc-risk-basic-grid-details',
  templateUrl: './risk-basic-grid-details.component.html',
  styleUrls: ['./risk-basic-grid-details.component.scss']
})
export class RiskBasicGridDetailsComponent {
  @Input() risk_dtl_grid_label_show: any;
  @Input() roleChecker: boolean = false
  gridData: any = []
  @Input() rcmId: any;
  @Input() individualAuditPlanSrno: any;
  @Input() auditData: any;
  mySelection: any = []
  @Input() currentStep: any;
  @Output() statusCheck=new EventEmitter<any>();
  loadComponent: any = {
    'ira': InherentRiskAssessmentComponent,
    'ca': ControlAssessmentComponent,
    'ap': AuditPgmComponent, 'wps': WorkpaperSectionComponent, 
    'obs': ObservationEntryComponent,
    'rr':ResidualRiskRatingComponent
  }
  disabled:boolean=false
  loadTitle: any = {
    'ira': 'Inherent Risk', 'ca': 'Control Assessment', 'ap': 'Audit Program',
    'wps': "Workpaper Section", 'obs': "Observation",'rr': 'Residual Risk'
  }
  checkChildren: any = { 1: 'inherentRiskAssessment', 2: 'controlAssessment', 
    3: 'auditProgram', 4: 'workPaperSection', 5: 'observation',6:'residualRisk' }
  checkLoadChildren: any = { 'ira': 'inherentRiskAssessment', 'ca': 'controlAssessment',
     'ap': 'auditProgram', 'wps': 'workPaperSection', 'obs': 'observation','rr':'residualRisk' }
  pathurl: any = { 1: 'ira', 2: 'ca', 3: 'ap', 4: 'wps', 5: 'obs',6:'rr' }
current_status:any='';
  @Input() aeId: any;
  @Input() roleApprover: any
  maxGridWidth: string;
  roleAuditee: boolean;
  obs_approve: boolean;
  roleMaker: boolean;
  constructor(private dialogService: DialogService, public service: RcmService,public notification:EwsNotificationService) {

  }
  ngOnChanges(changes: SimpleChanges) {
    if (changes['currentStep']) {
      this.gridData = []
      this.loadGrid();
      this.getScreenSize()
    }
  }
  ngOnInit() {
    console.log(this.risk_dtl_grid_label_show);
    console.log(this.roleChecker);
    this.loadGrid();
    
    this.getScreenSize()
      this.checkAuditee()
    }
  
    checkAuditee(){
      let helper = new JwtHelperService();
          let token = sessionStorage.getItem('oauth-access-token');
          const tokenPayload = helper.decodeToken(token);
          let roles = tokenPayload.authorities;
         if(roles.includes('ROLE_RCM_R_AUDITEE_ERM')){
          this.roleAuditee=true;
          this.roleApprover=true;
         }
         if(roles.includes("ROLE_RCM_W_MAKER_ERM")){
          this.roleMaker=true;
          // this.roleApprover=true;
         }
         
        
    }
  @HostListener('window:resize', ['$event'])
  public getScreenSize(_event?) {
    let width = window.innerWidth;
    // if (this.currentStep > 3) {
      this.maxGridWidth = width - 110 + "px";
    // } else {
      // this.maxGridWidth = width + "px";
    // }
  }
  loadGrid() {
    let rootPath = this.pathurl[this.currentStep];
    let prevPath = ''
    this.mySelection=[]
    if (this.currentStep > 1) {
      prevPath = this.checkChildren[this.currentStep - 1]
    }
    this.gridData = []
    this.service.loadRiskDetails(rootPath, this.individualAuditPlanSrno).subscribe((res: any) => {
      console.log(res)
      this.gridData = res;
      let childrenPath = this.checkChildren[this.currentStep];
      console.log(childrenPath)
      if (prevPath != '') {
        let re_gridData = []
        if(this.currentStep<=3){
        this.gridData.forEach((ele: any) => {
          if ((ele[prevPath] && (ele[prevPath]['status'] == 'COMPLETED'
             || ele[prevPath]['status'] == 'APPROVED')) || ele['isActive'] == 'N') {
            re_gridData.push(ele)
          }
        })
      } else{
   this.gridData.forEach((ele: any) => {
          if ((ele[prevPath] && (ele[prevPath]['status'] == 'APPROVED')) || ele['isActive'] == 'N') {
            re_gridData.push(ele)
          }
        })
      }
        this.gridData = re_gridData;
      }
      this.gridData.forEach((ele: any) => {
        if (ele[childrenPath]) {
          ele.tab_cmt = ele[childrenPath]['reviewerComment'] ? ele[childrenPath]['reviewerComment'] : null
          ele.tab_status = ele[childrenPath]['status']
          
        }
      })
      if (this.roleChecker) {
        this.gridData = this.gridData.filter((ele: any) => {
          return ele.tab_status == 'COMPLETED' || ele.tab_status == 'SUBMITTED_FOR_REVIEW'
           || ele.tab_status == 'APPROVED' || ele.tab_status == 'SUBMITTED_FOR_APPROVED' 
           || ele.tab_status=='SUBMITTED_FOR_AUDITING_REVIEW';
        })
      }
      this.obs_approve=this.gridData.find((ele:any)=>{ele.tab_status=='SUBMITTED_FOR_AUDITING_REVIEW'})
      if (this.roleApprover) {
        this.gridData = this.gridData.filter((ele: any) => { return ele.tab_status == 'COMPLETED'
           || ele.tab_status == 'APPROVED' || ele.tab_status == 'SUBMITTED_FOR_APPROVED' 
          ||ele.tab_status=='SUBMITTED_FOR_AUDITEE_REVIEW' })
      }
    })
  }
  openAction(comp: string, dataItem) {
    console.log(this.loadComponent[comp])
    let action_title = this.loadTitle[comp] + ' - ' + dataItem.riskId;
    const dialogRef: DialogRef = this.dialogService.open({
      title: action_title,
      // InherentRiskAssessmentComponent
      // Show component
      content: this.loadComponent[comp],
      width: "80%"

    });

    const info = dialogRef.content.instance;
    info.aeId = this.aeId;
    info.rcmId = dataItem.id;

    info.roleChecker = this.roleChecker;
    info.roleApprover = this.roleApprover;
    let childrenPath = this.checkLoadChildren[comp]
    // childrenPath=childrenPath=='auditProgram'?'auditProgramDetails':childrenPath
    if (childrenPath == 'workPaperSection') {
      info.controlAssessment = dataItem.controlAssessment
      info['auditProgramDetails'] = dataItem.auditProgram
      info['mainGrid'] = [dataItem]
    }
    if (childrenPath == 'residualRisk') {
        info.controlAssessment = dataItem.controlAssessment
        info.inherentRiskAssessment=dataItem.inherentRiskAssessment;
    }
    if (dataItem[childrenPath]) {
      if (childrenPath != 'auditProgram') {
        info[childrenPath] = dataItem[childrenPath];
      } else {
        info['auditProgramDetails'] = dataItem[childrenPath];
      }
      // childrenPath=childrenPath=='auditProgram'?'auditProgramDetails':childrenPath
    }
    info.status = "Pending"
    dialogRef.result.subscribe((result) => {
      // if (result == 'Success') {
      //   this.loadGrid()
      // }
      this.loadGrid()
      if (result instanceof DialogCloseResult) {
        console.log("close");
      }
    });

  }
  setParameter(dialogRef, comp) {

  }

  public isDisabled(args: any): any {
    // Example: Disable the row if 'UnitsOnOrder' is 0

    return {
      'k-disabled': args.dataItem.isActive == 'N' && args.dataItem.status == "COMPLETED"
    };


  }
  submit_review(path) {
    let notification_msg=path=='submit'?'The review was submitted successfully':'The request has been accepted successfully.';
    let rootPath = this.pathurl[this.currentStep];
    let validationResult=path=='submit'?this.validateResult():true;
    this.disabled=true;
    
    let url = `api/rcm/${rootPath}/${path}`
    if(validationResult){
    this.service.submitReview(url, this.mySelection).subscribe((res: any) => {
      if(res && res['status']){
        this.disabled=false;
        this.notification.showNotification(notification_msg)
        this.statusCheck.emit('reload')
      }
      this.mySelection = []
      this.loadGrid()
    },err=>{
      // console.log(err)
      this.notification.showErrorNotification(err.error.errorMsg)
    })
  } else{
    this.mySelection=[]
    this.notification.showErrorNotification("Please add and submit the corresponding fields")
  }
  }
  validateResult(){

    
    let current_tab_field=this.checkChildren[this.currentStep]
    let checkLength=0;
    this.gridData.forEach((ele:any)=>{
      if(current_tab_field!='workPaperSection'){
      if(this.mySelection.includes(ele.id)&&ele[current_tab_field]){
checkLength++;
      }
    } else if(current_tab_field=='workPaperSection'){
      if(this.mySelection.includes(ele.id)&&ele[current_tab_field] && ele['testingResults']){
checkLength++;
      }
    }
    })
    return this.mySelection.length==checkLength?true:false
  }
  public removeHandler({ dataItem }, title) {
    // this.editService.remove(dataItem);
    const dialogRef: DialogRef = this.dialogService.open({
      title: title,
      content: ApprovalRejectCommonComponent,
      width: "40%"
    })
    const info = dialogRef.content.instance as ApprovalRejectCommonComponent;
    info.label = title == 'Decline' ? 'Are you sure you want to  Decline the Risk Details' : 'Are you sure you want to  reject the Risk Details';
    info.iraId = dataItem.id;
    info.tilte = title;
    info.fromMaker=this.roleMaker?true:false;
    info.tab = this.pathurl[this.currentStep];
    dialogRef.result.subscribe((result) => {
      if (result == 'Success') {
        this.loadGrid();
        this.statusCheck.emit('reload')
      }
      if (result instanceof DialogCloseResult) {
        console.log("close");
      }
    });

  }

  onCheckboxChange(dataItem, checked: boolean) {
    this.disabled=false
    this.current_status=dataItem['tab_status'];
    if (checked) {
      this.mySelection.push(dataItem.id);
    } else {
      this.mySelection = this.mySelection.filter(key => key !== dataItem.id);
    }
  }
}
