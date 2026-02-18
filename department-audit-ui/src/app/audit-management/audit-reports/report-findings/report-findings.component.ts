import { Component, ComponentRef, EventEmitter, HostListener, Input, Output, SimpleChanges, ViewChild } from '@angular/core';
import { DialogCloseResult, DialogRef, DialogService } from '@progress/kendo-angular-dialog';
import { InherentRiskAssessmentComponent } from '../../audit-execute/audit-management-basic/inherent-risk-assessment/inherent-risk-assessment.component';
import { ControlAssessmentComponent } from '../../audit-execute/audit-management-basic/control-assessment/control-assessment.component';
import { AuditPgmComponent } from '../../audit-execute/audit-management-basic/audit-pgm/audit-pgm.component';
import { WorkpaperSectionComponent } from '../../audit-execute/audit-management-basic/workpaper-section/workpaper-section.component';
import { RcmService } from '../../audit-execute/audit-management-basic/service/rcm-service.service';
import { ApprovalRejectCommonComponent } from '../../audit-execute/audit-management-basic/approval-reject-common/approval-reject-common.component';
import { GridComponent, RowArgs } from '@progress/kendo-angular-grid';
import { ObservationEntryComponent } from '../../audit-execute/audit-management-basic/observation-entry/observation-entry.component';
import { JwtHelperService } from '@auth0/angular-jwt';
import { ResidualRiskRatingComponent } from '../../audit-execute/audit-management-basic/residual-risk-rating/residual-risk-rating.component';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AuditReportService } from '../service/audit-report.service';
import { Router } from '@angular/router';
import { ReportApprovalRejectCommonComponent } from '../report-approval-reject-common/report-approval-reject-common.component';
import { catchError, switchMap, tap } from 'rxjs/operators';
import { from, of } from 'rxjs';
import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'grc-report-findings',
  templateUrl: './report-findings.component.html',
  styleUrls: ['./report-findings.component.scss'],
    providers: [DatePipe]
})
export class ReportFindingsComponent {
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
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
  disabled:boolean=false;
  disabledIAMangrBtn:boolean = true;
  loadTitle: any = {
    'ira': 'Inherent Risk', 'ca': 'Control Assessment', 'ap': 'Audit Program',
    'wps': "Workpaper Section", 'obs': "Observation",'rr': 'Residual Risk'
  }
  checkChildren: any = { 1: 'inherentRiskAssessment', 2: 'controlAssessment', 
    3: 'auditProgram', 4: 'workPaperSection', 5: 'observation',6:'residualRisk' }
  checkLoadChildren: any = { 'ira': 'inherentRiskAssessment', 'ca': 'controlAssessment',
     'ap': 'auditProgram', 'wps': 'workPaperSection', 'obs': 'observation','rr':'residualRisk' }
  pathurl: any = { 0: 'fs', 1: 'ira', 2: 'ca', 3: 'ap', 4: 'wps', 5: 'obs',6:'rr' }
  current_status:any='';
  @Input() aeId: any;
  @Input() roleApprover: any
  maxGridWidth: string;
  roleAuditee: boolean;
  obs_approve: boolean;
  roleMaker: boolean;

  public current_tab_status: any = null;
  public loading: boolean = true;

  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public exportDisable = true;
  public profileName: any;

  constructor(private datePipe: DatePipe, private dialogService: DialogService, public service: RcmService, public auditReportService: AuditReportService, public notification:EwsNotificationService,
    private router: Router
  ) {
  }
  ngOnChanges(changes: SimpleChanges) {
    if (changes['currentStep'] && this.current_tab_status) {
      this.gridData = []
      this.loadGrid();
      this.getScreenSize()
    }
  }
  async ngOnInit() {
    this.profileName = sessionStorage.getItem("username");
    await this.getAllTabStatus();  // ensures it completes first
    this.loading = true;
    // console.log(this.risk_dtl_grid_label_show);
    // console.log(this.roleChecker);    
    this.getScreenSize();
    this.checkAuditee();
  }

    // async getAllTabStatus() {
    //   this.auditReportService.getAllTabStatus(this.individualAuditPlanSrno).subscribe((res: any) => {
    //     // console.log(res);
    //     if(res && res.findings.status) {
    //       this.current_tab_status = res.findings.status;
    //     }
    //     await this.loadGrid();
    //   });
    // }
    getAllTabStatus() {
      this.auditReportService.getAllTabStatus(this.individualAuditPlanSrno).pipe(
        tap((res: any) => {
          // Update current tab status
          if (res?.findings?.status) {
            this.current_tab_status = res.findings.status;
          }
        }),
        switchMap(() => from(this.loadGrid())), // convert async loadGrid() to Observable
        catchError(err => {
          console.error('Error in fetching tab status or loading grid', err);
          return of(null); // prevent stream from breaking
        })
      ).subscribe();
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

  scrollToBottom() {
    // window.scrollTo({
    //   top: document.body.scrollHeight,
    //   behavior: 'smooth' // optional for smooth scrolling
    // });
    const scrollStep = () => {
      const currentScroll = window.scrollY;
      const viewportHeight = window.innerHeight;
      const totalHeight = document.body.scrollHeight;

      // If not at bottom yet, keep scrolling
      if (currentScroll + viewportHeight < totalHeight - 2) {
        window.scrollBy(0, 40); // scroll step (adjust speed here)
        requestAnimationFrame(scrollStep);
      } else {
        console.log('✅ Reached the bottom!');
        console.log(`Scroll position: ${currentScroll}px`);
        console.log(`Total document height: ${totalHeight}px`);
      }
    };
    requestAnimationFrame(scrollStep);
  }

  async loadGrid() {
    
    // let rootPath = this.pathurl[this.currentStep];
    // let prevPath = ''
    // this.mySelection=[]
    // if (this.currentStep > 1) {
    //   prevPath = this.checkChildren[this.currentStep - 1]
    // }
    this.gridData = []
    this.auditReportService.getFindings(this.individualAuditPlanSrno).subscribe((res: any) => {
      console.log(res)
      this.gridData = res.result;
      console.log(this.current_tab_status);
      if(this.current_tab_status != 'SUBMITTED_FOR_REVIEW') {
        this.checkIfAllFindingsAvailable();
      }
      this.loading = false;
        // this.scrollToBottom();
  //     let childrenPath = this.checkChildren[this.currentStep];
  //     console.log(childrenPath)
  //     if (prevPath != '') {
  //       let re_gridData = []
  //       if(this.currentStep<=3){
  //       this.gridData.forEach((ele: any) => {
  //         if ((ele[prevPath] && (ele[prevPath]['status'] == 'COMPLETED'
  //            || ele[prevPath]['status'] == 'APPROVED')) || ele['isActive'] == 'N') {
  //           re_gridData.push(ele)
  //         }
  //       })
  //     } else{
  //  this.gridData.forEach((ele: any) => {
  //         if ((ele[prevPath] && (ele[prevPath]['status'] == 'APPROVED')) || ele['isActive'] == 'N') {
  //           re_gridData.push(ele)
  //         }
        })
  //     }
  //       this.gridData = re_gridData;
      // }
    //   this.gridData.forEach((ele: any) => {
    //     if (ele[childrenPath]) {
    //       ele.tab_cmt = ele[childrenPath]['reviewerComment'] ? ele[childrenPath]['reviewerComment'] : null
    //       ele.tab_status = ele[childrenPath]['status']
          
    //     }
    //   })
    //   if (this.roleChecker) {
    //     this.gridData = this.gridData.filter((ele: any) => {
    //       return ele.tab_status == 'COMPLETED' || ele.tab_status == 'SUBMITTED_FOR_REVIEW'
    //        || ele.tab_status == 'APPROVED' || ele.tab_status == 'SUBMITTED_FOR_APPROVED' 
    //        || ele.tab_status=='SUBMITTED_FOR_AUDITING_REVIEW';
    //     })
    //   }
    //   this.obs_approve=this.gridData.find((ele:any)=>{ele.tab_status=='SUBMITTED_FOR_AUDITING_REVIEW'})
    //   if (this.roleApprover) {
    //     this.gridData = this.gridData.filter((ele: any) => { return ele.tab_status == 'COMPLETED'
    //        || ele.tab_status == 'APPROVED' || ele.tab_status == 'SUBMITTED_FOR_APPROVED' 
    //       ||ele.tab_status=='SUBMITTED_FOR_AUDITEE_REVIEW' })
    //   }
    // })
  }

  // 🔹 Call this whenever grid data changes
  checkIfAllFindingsAvailable() {
    // Enable only if every row has findingsAvailable true
    this.disabledIAMangrBtn = !this.gridData.every(item => item.findingsAvailable === true);
    console.log("this.disabledIAMangrBtn: "+this.disabledIAMangrBtn);
  }

  addOrView(dataItem: any) {
    console.log(dataItem);
    this.auditReportService.dataItem = dataItem;
    this.router.navigate(["/side-navbar", "add-findings"], {});
  }

  goToViewAllFindings(dataItem: any, isFromViewAll) {
    console.log(dataItem);
    this.auditReportService.dataItem = dataItem;
    this.auditReportService.iapSrNo = this.individualAuditPlanSrno;
    this.auditReportService.isFromViewAll = isFromViewAll;
    this.auditReportService.current_tab_status = this.current_tab_status;
    this.router.navigate(["/side-navbar", "view-all-findings"], {});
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
    let notification_msg = '';
    let idsToSend: any[] = [];
    if(path == 'submit') {
      notification_msg = 'The review was submitted successfully';
      // send all row IDs
      idsToSend = this.gridData.map((row: any) => row.id);
    } 
    
    let url = `api/rcm/finding/${path}`
    this.auditReportService.submitReview(url, idsToSend).subscribe((res: any) => {
      if(res && res['status']){
        this.disabledIAMangrBtn = true;
        this.notification.showNotification(notification_msg);
        this.statusCheck.emit('reload');
      }
    },err=>{
      // console.log(err)
      this.notification.showErrorNotification(err.error.errorMsg)
    })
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
    const dialogRef: DialogRef = this.dialogService.open({
      title: title,
      content: ReportApprovalRejectCommonComponent,
      width: "40%"
    })
    const info = dialogRef.content.instance as ReportApprovalRejectCommonComponent;
    info.label = title == 'Decline' ? 'Are you sure you want to Decline the Risk Details' : 'Are you sure you want to accept the Risk Details';
    info.riskId = title == 'Decline' ? dataItem.id : this.mySelection;
    info.title = title == 'Decline' ? 'Decline' : 'Accept';
    info.fromMaker=this.roleMaker?true:false;
    info.tab = this.pathurl[this.currentStep];
    dialogRef.result.subscribe((result) => {
      if (result == 'Success') {
        this.loadGrid();
        this.mySelection = [];
        this.statusCheck.emit('reload');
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

  public onExportItemClick(item) {
        if (item.text == 'PDF') {
          this.gridComponent.saveAsPDF();
        } else if (item.text == 'Excel') {
          this.gridComponent.saveAsExcel();
        }
      }
      public onExcelExport(args: any): void {
        args.preventDefault();
        const workbook = args.workbook;
        const rows = workbook.sheets[0].rows;
        const newDate = Date.now()
        const datewithTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss', '+04:00');
        const profileAndDate = `Report Fetched By: ${this.profileName}\nReport Created On: ${datewithTime}`;
        rows.unshift({
          cells: [
            {
              value: 'Abu Dhabi Media Office',
              colSpan: 2,
              color: 'black',
              textAlign: 'left',
              fontSize: 18,
              bold: true,
            },
            {
              value: 'Master-Audit-Plan-List',
              colSpan: 1,
              color: 'black',
              textAlign: 'center',
              fontSize: 18,
              bold: true,
            }, {
              value: profileAndDate,
              colSpan: 3,
              color: 'black',
              textAlign: 'right',
              fontSize: 16,
              bold: true,
              wrap: true,
            },
          ],
          height: 50,
        });
        workbook.sheets[0].rows = [...workbook.sheets[0].rows,];
        new Workbook(workbook).toDataURL().then((dataUrl: string) => {
          saveAs(dataUrl, `Master-Audit-Plan-List.xlsx`);
        });
      }
}
