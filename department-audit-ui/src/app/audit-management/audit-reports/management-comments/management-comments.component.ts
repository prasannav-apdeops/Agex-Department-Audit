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
  selector: 'grc-management-comments',
  templateUrl: './management-comments.component.html',
  styleUrls: ['./management-comments.component.scss'],
  providers: [DatePipe]
})

export class ManagementCommentsComponent {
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
  pathurl: any = { 0: 'fs', 1: 'dr', 2: 'cm', 3: 'mgt', 4: 'fr' };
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
  
  // ngOnChanges(changes: SimpleChanges) {
  //   if (changes['currentStep'] && this.current_tab_status) {
  //     this.gridData = []
  //     this.loadGrid();
  //     this.getScreenSize()
  //   }
  // }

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
          if (res?.managementComments?.status) {
            this.current_tab_status = res.managementComments.status;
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
    this.gridData = []
    this.auditReportService.getManagerCmts(this.individualAuditPlanSrno).subscribe((res: any) => {
      console.log(res)
      this.gridData = res.result;
      console.log(this.current_tab_status);
      if(this.current_tab_status != 'SUBMITTED_FOR_REVIEW') {
        this.checkIfAllFindingsAvailable();
      }
      this.loading = false;
    })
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

  goToViewAllFindings(dataItem: any) {
    this.auditReportService.dataItem = dataItem;
    this.auditReportService.current_tab_status = this.current_tab_status;
    this.router.navigate(["/side-navbar", "add-management-comments"], {});
  }

  public isDisabled(args: any): any {
    // Example: Disable the row if 'UnitsOnOrder' is 0

    return {
      'k-disabled': args.dataItem.isActive == 'N' && args.dataItem.status == "COMPLETED"
    };


  }
  
  public acceptComments(title) {
    const dialogRef: DialogRef = this.dialogService.open({
      title: title,
      content: ReportApprovalRejectCommonComponent,
      width: "40%"
    })
    const info = dialogRef.content.instance as ReportApprovalRejectCommonComponent;
    info.label = title == 'Reject' ? 'Are you sure you want to reject with the Reports' : 'Are you sure you want to approve with the Reports';
    info.riskId = this.individualAuditPlanSrno;
    info.title = title == 'Reject' ? 'Reject' : 'Approve';
    info.fromMaker=this.roleMaker?true:false;
    info.tab = this.pathurl[this.currentStep];
    
    dialogRef.result.subscribe({
      next: (result: any) => {
        if (result && result.action === 'Success') {
          this.statusCheck.emit({
            action: 'reload',
            status: result.status
          });
          this.current_tab_status = result.status;
        }

        if (result instanceof DialogCloseResult) {
          console.log("Dialog closed");
        }
      },
      error: (err) => {
        console.error('Dialog error:', err);
      },
      complete: () => {
        // optional
      }
    });
  }

  submit_review(path) {
      let notification_msg = '';
      let idsToSend: any;
      if(path == 'submit') {
        notification_msg = 'The review was submitted successfully';
        idsToSend = { "individualAuditPlanSrno": this.individualAuditPlanSrno}
      }
      let url = `api/rcm/management-comments/${path}`
      this.auditReportService.submitClosingMeeting(url, idsToSend).subscribe((res: any) => {
        if(res && res['status']){
          this.notification.showNotification(notification_msg);
          this.disabledIAMangrBtn = true;
          // this.statusCheck.emit('reload');
          this.statusCheck.emit({
            action: 'reload',
            // status: result.status
          });
        }
      },err=>{
        this.notification.showErrorNotification(err.error.errorMsg);
      })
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
