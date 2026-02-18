import { Component, ComponentRef, EventEmitter, HostListener, Input, Output, SimpleChanges, ViewChild } from '@angular/core';
import { DialogCloseResult, DialogRef, DialogService } from '@progress/kendo-angular-dialog';
import { RcmService } from '../../audit-execute/audit-management-basic/service/rcm-service.service';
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
import { AuditService } from '../../services/audit.service';
import { groupBy, GroupDescriptor } from '@progress/kendo-data-query';

@Component({
  selector: 'grc-survey-report',
  templateUrl: './survey-report.component.html',
  styleUrls: ['./survey-report.component.scss'],
  providers: [DatePipe]
})
export class SurveyReportComponent {
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @Input() risk_dtl_grid_label_show: any;
  @Input() roleChecker: boolean = false
  gridData: any = [];
  displayData: any = [];
  displayTemplateData: any = [];
  auditeeList: any = [];
  public gridView: any[] ;
  public gridViewTemplate: any[] ;
  public groups: GroupDescriptor[] = [{ field: "section", dir: "desc" }];
  public groupsByTemplate: GroupDescriptor[] = [{ field: "templateName", dir: "desc" }];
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

  auditableEntitys: any;

  public auditableEntityDetails: any;
  
  draftID: any = null;
  draftReportId: any = null;
  showGenPdf:boolean = false;
  showViewPdf:boolean = false;

  showViewTemplate: boolean = false

  constructor(private datePipe: DatePipe, private dialogService: DialogService, private userGroupService: UserGroupService, public service: RcmService, public auditReportService: AuditReportService, public notification:EwsNotificationService,
    private router: Router, private auditService: AuditService
  ) {
  }
  
  
  async ngOnInit() {
    this.getAuditeeList();
    this.loading = true;
    this.profileName = sessionStorage.getItem("username");
    
    await this.getAllTabStatus();  // ensures it completes first
    
    this.getScreenSize();
    this.checkAuditee();
  }

  getAllTabStatus() {
    this.auditReportService.getAllTabStatus(this.individualAuditPlanSrno).pipe(
      tap((res: any) => {
        // Update current tab status
        if (res?.finalReport?.status) {
          this.current_tab_status = res.finalReport.status;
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

  goToFillSurvey(dataItem: any) {
    this.router.navigate(["/side-navbar", "fill-survey-form"]);
    dataItem.individualAuditPlanSrno = this.individualAuditPlanSrno;
    this.auditReportService.surveyInfo = dataItem;
  }

  async loadGrid() {
    this.gridData = []
    this.auditReportService.getSurveyList(this.individualAuditPlanSrno).subscribe((res: any) => {
      if(res) {
        console.log(this.current_tab_status);
        // this.gridData = res.result.map(item => {
        //   // Case 1: Survey is NOT published → take auditee list from getAuditeeList()
        //   if (!item.isPublished) {
        //     return {
        //       ...item,
        //       auditeeDetails: [...this.auditeeList], // take from API #2
        //       auditeeName: this.auditeeList.map(x => x.userName).join(', ')
        //     };
        //   }

        //   // Case 2: Survey IS published → auditeeDetails already included in response
        //   return {
        //     ...item,
        //     auditeeDetails: item.auditeeDetails || [],
        //     auditeeName: (item.auditeeDetails || []).map(x => x.auditeeName).join(', ')
        //   };
        // });
        const finalRows: any[] = [];

    //     res.result = [
    //     {
    //         "id": 1,
    //         "templateName": "Survey_Form",
    //         "isPublished": false
    //     },
    //     {
    //         "id": 11,
    //         "templateName": "Survey_Formsdadadasdad",
    //         "isPublished": false
    //     }
    // ]

        res.result.forEach((item: any) => {

        //   // UNPUBLISHED → take auditee list from getAuditeeList()
          let auditees = [];
          if (!item.isPublished) {
            auditees = [...this.auditeeList].map(a => ({
              auditeeId: a.userId,
              auditeeName: a.userName,
              status: "NOT_PUBLISHED"
            }));
             //   // CREATE ONE ROW PER AUDITEE
          auditees.forEach((aud) => {
            finalRows.push({
              id: item.id,
              templateName: item.templateName,
              auditeeId: aud.auditeeId,
              auditeeName: aud.auditeeName,
              isPublished: item.isPublished,   // FIXED
              status: aud.status
            });
          });
          }
           else {
            // PUBLISHED → use auditeeDetails returned from API
             //   // CREATE ONE ROW PER AUDITEE
          (item.auditeeDetails || []).forEach((aud) => {
            finalRows.push({
              id: item.id,
              templateName: item.templateName,
              auditeeId: aud.auditeeId,
              auditeeName: aud.auditeeName,
              isPublished: item.isPublished,   // FIXED
              status: aud.status
            });
          });
          }

       
        });
        // Set to grid
        this.displayTemplateData = [...finalRows];
       
        this.gridViewTemplate = groupBy([...this.displayTemplateData], this.groupsByTemplate);
        // this.gridViewTemplate = groupBy(this.displayTemplateData, this.groupsByTemplate);
        this.loading = false;
      }
    }, err => {
        this.loading = false;
        this.gridData = [];
      },
      () => {
        this.loading = false;
      }
    );
  }

  getAuditeeList() {
    this.auditeeList=[];
    let auditableString = this.auditData[0].auditableString;
      this.auditService.getAuditeeDD(auditableString).subscribe(
        res => {
    //       this.auditeeList = [
    //     {
    //         "userId": "dk140118",
    //         "userName": "Aman",
    //         "email": "dinesh.kumar@bahwancybertek.com"
    //     },
    //     {
    //         "userId": "dk140119",
    //         "userName": "Aman1",
    //         "email": "dinesh.kumar@bahwancybertek.com"
    //     }, {
    //         "userId": "dk140117",
    //         "userName": "Aman2",
    //         "email": "dinesh.kumar@bahwancybertek.com"
    //     }
    // ]
    this.auditeeList = res.result;
        }
      );
  }

  public viewTemplate(dataItem: any) {
    this.showViewTemplate = true;
    this.loading = true;
    this.auditReportService.viewTemplateById(dataItem.id).subscribe((res: any) => {
      this.displayData = res.result;
      this.gridView = groupBy(this.displayData, this.groups);
      this.loading = false;
    }, err => {
        this.loading = false;
        this.gridData = [];
      },
      () => {
        this.loading = false;
      }
    );
  }

  closeTemplate() {
    this.showViewTemplate = false;
  }

  // showPublishForGroup(group: any): boolean {
  //   console.log("GROUP HEADER:", group);
  //   return group.items.some((x: any) => x.isPublished === false);
  // }

isFirstRowOfSurvey(rowIndex: number, row: any): boolean {
  if (rowIndex === 0) return true;
  return this.gridViewTemplate[rowIndex - 1].templateName !== row.templateName;
}

isGroupPublished(templateName: string): boolean {
  return this.gridViewTemplate
    .filter(x => x.templateName === templateName)
    .every(x => x.isPublished === true);
}

  publishSurveyGroup(dataItem: any) {
    this.loading = true;
    const rows = this.displayTemplateData.filter(x => x.templateName === dataItem.templateName);
    let payload = {
      individualAuditPlanSrno: this.individualAuditPlanSrno,
      rcmSurveyFormDetailsId: dataItem.id,
      auditeDetails: rows.map(row => ({
        auditeeName: row.auditeeName,
        auditeeId: row.auditeeId
      }))
    };
    this.auditReportService.publishSurvey(payload).subscribe((res: any) => {
        dataItem.isPublished = true;
        dataItem.status = 'PUBLISHED';
        this.statusCheck.emit('reload');
        this.notification.showNotification("Survey has been published to Auditee");
        this.loading = false;
      }, err => {
        this.notification.showErrorNotification("Unable to publish");
        this.loading = false;
        dataItem.isPublished = false;
      },
      () => {
        this.loading = false;
      }
    );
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

  onGridDataBound(e: any) {
  const grid = e.sender;

  const rows = grid?.table?.nativeElement?.querySelectorAll("tbody tr");
  if (!rows || rows.length === 0) return;

  // Locate Publish column index dynamically
  const publishColumnIndex = this.getColumnIndex(grid, "Publish");
  if (publishColumnIndex === -1) return;

  let currentGroupValue = null;
  let groupCells: any[] = [];

  rows.forEach((row: any) => {
    const groupCell = row.querySelector("td.k-group-cell");
    const publishCell = row.cells[publishColumnIndex];

    // New group starts when there is a group-cell present
    if (groupCell) {
      // merge previous group
      this.applyRowSpan(groupCells);

      // reset
      groupCells = [];
      currentGroupValue = groupCell.innerText.trim();
    }

    groupCells.push(publishCell);
  });

  // Apply merge for last group
  this.applyRowSpan(groupCells);
}

applyRowSpan(cells: any[]) {
  if (!cells || cells.length <= 1) return;

  // First cell becomes merged cell
  const first = cells[0];
  first.setAttribute("rowspan", cells.length);

  // Hide all other cells
  for (let i = 1; i < cells.length; i++) {
    cells[i].style.display = "none";
  }
}

getColumnIndex(grid: any, columnTitle: string): number {
  const headerCells = grid.wrapper.nativeElement.querySelectorAll("thead th");
  for (let i = 0; i < headerCells.length; i++) {
    if (headerCells[i].innerText.trim() === columnTitle) {
      return i;
    }
  }
  return -1;
}

}
