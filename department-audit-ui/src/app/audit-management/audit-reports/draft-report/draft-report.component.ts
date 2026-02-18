import { Component, ComponentRef, EventEmitter, HostListener, Input, Output, SimpleChanges, ViewChild } from '@angular/core';
import { DialogCloseResult, DialogRef, DialogService } from '@progress/kendo-angular-dialog';
import { RcmService } from '../../audit-execute/audit-management-basic/service/rcm-service.service';
import { ApprovalRejectCommonComponent } from '../../audit-execute/audit-management-basic/approval-reject-common/approval-reject-common.component';
import { GridComponent, RowArgs } from '@progress/kendo-angular-grid';
import { JwtHelperService } from '@auth0/angular-jwt';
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
import { UserGroupService } from 'src/app/user-management/services/user-group.service';

@Component({
  selector: 'grc-draft-report',
  templateUrl: './draft-report.component.html',
  styleUrls: ['./draft-report.component.scss'],
  providers: [DatePipe]
})

export class DraftReportComponent {
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @Input() risk_dtl_grid_label_show: any;
  @Input() roleChecker: boolean = false
  gridData: any = [];
  displayData: any = [];
  @Input() rcmId: any;
  @Input() individualAuditPlanSrno: any;
  @Input() auditData: any;
  mySelection: any = []
  @Input() currentStep: any;
  @Output() statusCheck=new EventEmitter<any>();
  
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

  companyList = [
    { id: 1, name: 'Abu Dhabi Media Office' },
  ];
  selectedCompany: any = null;
  auditableEntitys: any;
  showGenPdf:boolean = false;
  showViewPdf:boolean = false;


  
  // Single top "Add New" row
  newRow = { isNew: true, name: '', designation: '', auditableEntity: null };
  
  public auditableEntityDetails: any;
  public userNameList: any;
  auditMessage = '';
  executiveSummary = '';
  draftID: any = null;
  
  constructor(private datePipe: DatePipe, private dialogService: DialogService, private userGroupService: UserGroupService, public service: RcmService, public auditReportService: AuditReportService, public notification:EwsNotificationService,
    private router: Router
  ) {
  }
 
  ngAfterViewInit() {
    // Auto-focus the first editable cell on load
    setTimeout(() => this.focusFirstInput(), 200);
  }

   async ngOnInit() {
    this.loading = true;
    this.getPdfStatus();
    this.auitableEntityGetAll();
    this.getAllUserList();
    this.profileName = sessionStorage.getItem("username");
    // this.selectedCompany = this.companyList[0];
    this.selectedCompany = this.companyList[0].name;
    
    await this.getAllTabStatus();  // ensures it completes first
      
    this.getScreenSize();
    this.checkAuditee();
  }

  public getPdfStatus() {
    this.auditReportService.getPdfStatus(this.individualAuditPlanSrno).subscribe({
      next: (response) => {
        if(response.result) {
          this.showGenPdf = false;
          this.showViewPdf = true;
        }
      },
      error: (err) => {
        this.showGenPdf = true;
        this.showViewPdf = false;
        this.notification.showErrorNotification(this.notification.getLangVal(err.error.message));
      },
    });
  }

  public auitableEntityGetAll(): void {
    this.userGroupService.auitableEntityGetAll().subscribe({
      next: (response) => {
        this.auditableEntityDetails = response.result;
      },
      error: (err) => {
        this.notification.showErrorNotification(this.notification.getLangVal(err.error.message));
      },
    });
  }

  public getAllUserList(): void {
    let auditableString = this.auditData[0].auditableString;
    this.auditReportService.getAllUsers(auditableString).subscribe({
      next: (response) => {
        this.userNameList = response.result;
      },
      error: (err) => {
        this.notification.showErrorNotification(this.notification.getLangVal(err.error.message));
      },
    });
  }

  getUserName(userId: any): string {
    const user = this.userNameList?.find(u => u.userId === userId);
    return user ? user.userName : '';
  }

  focusFirstInput() {
    const inputEl = document.querySelector('input[kendotextbox]') as HTMLInputElement;
    if (inputEl) inputEl.focus();
  }

  addRow() {
    this.loading = true;
    if (!this.newRow.name || !this.newRow.designation || !this.newRow.auditableEntity) {
      this.notification.showErrorNotification("Please fill all the columns");
      this.loading = false;
      return;
    }

    const added = {
      name: this.newRow.name,
      designation: this.newRow.designation,
      auditableEntity: this.newRow.auditableEntity,
      isEdit: false
    };

    this.gridData.unshift(added);

    // reset the new row
    this.newRow.name = null;
    this.newRow.designation = null;
    this.newRow.auditableEntity = null;
    this.saveGridData('save');
  }

  deleteRow(dataItem: any, index: number) {
    let idToDelete = dataItem.id;
    this.auditReportService.deleteParticipants(idToDelete).subscribe((res: any) => {
      this.gridData.splice(index, 1);
      this.refreshGrid();
      this.notification.showNotification("Deleted successfully");
      this.loading = false;
    }, err => {
        this.notification.showErrorNotification("Error while deleting data");
        this.loading = false;
        this.refreshGrid();
      },
      () => {
        this.loading = false;
      }
    );
  }

  editRow(dataItem: any) {
    dataItem.isEdit = true;
    dataItem.editBackup = { ...dataItem }; // backup in case of cancel
  }

  saveRow(dataItem: any) {
    dataItem.isEdit = false;
    delete dataItem.editBackup;
  }

  cancelEdit(dataItem: any) {
    Object.assign(dataItem, dataItem.editBackup);
    dataItem.isEdit = false;
    delete dataItem.editBackup;
  }

  saveGridData(path) {
    this.loading = true;
    const payload = {
      id: this.draftID || null,
      companyName: this.selectedCompany,
      auditMessage: this.auditMessage,
      executiveSummary: this.executiveSummary,
      // status: "IN_PROGRESS",
      individualAuditPlanSrno: this.individualAuditPlanSrno,

      // participants = your Kendo grid data
      participants: this.gridData.map((row: any) => ({
        id: row.id || null,
        name: row.name,
        designation: row.designation,
        auditableEntity: row.auditableEntity  // matches your dropdown binding [(ngModel)]="newRow.auditableEntity"
      }))
    };

    this.auditReportService.saveDrafts(payload).subscribe((res: any) => {
      this.auditMessage = res.result.auditMessage;
      this.draftID = res.result.id;
      this.executiveSummary = res.result.executiveSummary;
      this.individualAuditPlanSrno = res.result.individualAuditPlanSrno;
      this.gridData = res.result.participants;
      this.refreshGrid();
      if(path == 'submit') {
        this.submit_review('submit');
      } else {
        this.notification.showNotification("Drafts saved successfully");
        this.loading = false;
      }
    }, err => {
        this.notification.showErrorNotification("Error while saving data");
        this.loading = false;
        // this.gridData = [];
        this.refreshGrid();
      },
      () => {
        this.loading = false;
      }
    );

  }


  

  getAllTabStatus() {
    this.auditReportService.getAllTabStatus(this.individualAuditPlanSrno).pipe(
      tap((res: any) => {
        // Update current tab status
        if (res?.draftReport?.status) {
          this.current_tab_status = res.draftReport.status;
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
    }
    if(roles.includes("ROLE_RCM_W_MAKER_ERM")){
      this.roleMaker=true;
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

  refreshGrid() {
    this.gridData.map(item => {
      item.isEdit = false;
      item.isNew = false;
    })
    if(this.current_tab_status == 'IN_PROGRESS' || this.current_tab_status == 'DECLINED' || this.current_tab_status == 'PENDING_FOR_REVIEW') {
      this.displayData = [this.newRow, ...this.gridData];
    } else {
      this.displayData = [...this.gridData];
    }
  }

  async loadGrid() {
    this.gridData = []
    this.auditReportService.getAllDrafts(this.individualAuditPlanSrno).subscribe((res: any) => {
      
      this.auditMessage = res.result.auditMessage;
      this.draftID = res.result.id;
      this.executiveSummary = res.result.executiveSummary;
      this.individualAuditPlanSrno = res.result.individualAuditPlanSrno;
      this.gridData = res.result.participants;
      this.refreshGrid();
      
      console.log(this.current_tab_status);
      // if(this.current_tab_status != 'SUBMITTED_FOR_REVIEW') {
      //   this.checkIfAllFindingsAvailable();
      // }
      this.loading = false;
      // this.scrollToBottom();
    }, err => {
        //this.ewsNotificationService.showErrorNotification("Error while loading KRI data");
        this.loading = false;
        this.gridData = [];
        this.refreshGrid();
      },
      () => {
        this.loading = false;
      }
    );
  }

  // 🔹 Call this whenever grid data changes
  checkIfAllFindingsAvailable() {
    // Enable only if every row has findingsAvailable true
    this.disabledIAMangrBtn = !this.gridData.every(item => item.findingsAvailable === true);
    console.log("this.disabledIAMangrBtn: "+this.disabledIAMangrBtn);
  }


  submit_review(path) {
    this.disabled=true;
    let notification_msg = '';
    let idsToSend: any;
    if(path == 'submit') {
      notification_msg = 'The review was submitted successfully';
      idsToSend = { "individualAuditPlanSrno": this.individualAuditPlanSrno}
    } 
    // else if(path == 'accept') {
    //   notification_msg = 'The request has been accepted successfully';
    //   idsToSend = this.mySelection;
    // } else if(path == 'decline') {
    //   notification_msg = 'The request has been declined successfully';
    //   idsToSend = this.mySelection;
    // }
    
    let url = `api/rcm/draft-report/${path}`
    this.auditReportService.submitDraft(url, idsToSend).subscribe((res: any) => {
      if(res && res['status']){
        this.notification.showNotification(notification_msg);
        this.current_tab_status = 'SUBMITTED_FOR_REVIEW';
        this.statusCheck.emit('reload');
        this.loading = false;
      }
    },err=>{
      console.log(err)
      this.loading = false;
      this.notification.showErrorNotification(err.error.errorMsg);
    })
  }

  public acceptDraft(title) {
    let tabToBeUpdate;
    const dialogRef: DialogRef = this.dialogService.open({
      title: title,
      content: ReportApprovalRejectCommonComponent,
      width: "40%"
    })
    const info = dialogRef.content.instance as ReportApprovalRejectCommonComponent;
    info.label = title == 'Decline' ? 'Are you sure you want to decline with the Reports' : 'Are you sure you want to accept with the Reports';
    info.riskId = this.individualAuditPlanSrno;
    info.title = title == 'Decline' ? 'Decline' : 'Accept';
    info.fromMaker=this.roleMaker?true:false;
    info.tab = this.pathurl[this.currentStep];
    tabToBeUpdate = title == 'Decline' ? 'DECLINED' : 'COMPLETED';
    dialogRef.result.subscribe((result) => {
      if (result == 'Success') {
        this.statusCheck.emit('reload');
        this.current_tab_status = tabToBeUpdate;
      }
      if (result instanceof DialogCloseResult) {
        console.log("close");
      }
    });
  }

  viewReport() {
    let payload = {
      individualAuditPlanSrno: this.individualAuditPlanSrno,
    }
    this.auditReportService.viewPdfReport(payload).subscribe({
      next: (blob: Blob) => {
        const fileUrl = URL.createObjectURL(blob);
        // Open PDF in new browser tab
        window.open(fileUrl, '_blank');
        // cleanup to free memory
        setTimeout(() => URL.revokeObjectURL(fileUrl), 5000);
      },
      error: (err) => {
        this.notification.showErrorNotification('Unable to open PDF');
        console.error('Error opening PDF:', err);
      }
    });
  }

  genReport() {
    let payload = {
      individualAuditPlanSrno: this.individualAuditPlanSrno,
      auditee: this.auditData[0].auditee,
      auditableString: this.auditData[0].auditableString
    }
    this.auditReportService.genPdfReport(payload).subscribe({
      next: (blob: Blob) => {
        const fileUrl = URL.createObjectURL(blob);
        // Open PDF in new browser tab
        window.open(fileUrl, '_blank');
        // cleanup to free memory
        setTimeout(() => URL.revokeObjectURL(fileUrl), 5000);
        this.current_tab_status = 'PENDING_FOR_REVIEW';
        this.getPdfStatus();
      },
      error: (err) => {
        this.notification.showErrorNotification('Unable to open PDF');
        console.error('Error opening PDF:', err);
      }
    });
  }

  genReport1(): void {
    let payload = {
      individualAuditPlanSrno: this.individualAuditPlanSrno,
      auditee: this.auditData[0].auditee,
      auditableString: this.auditData[0].auditableString
    }

    this.auditReportService.genPdfReport(payload).subscribe({
      next: (blob: Blob) => {
        const blobUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = 'Audit_Report.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(blobUrl);
      },
      error: (err) => {
        this.notification.showErrorNotification('Unable to downloading PDF');
        console.error('Error downloading PDF:', err);
      }
    });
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
