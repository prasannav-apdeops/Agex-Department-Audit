import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { RiskMonitorService } from 'src/app/kri-lulu/services/risk-monitor.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';


import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { DatePipe } from '@angular/common';
import { AuditService } from 'src/app/audit-management/services/audit.service';
import { AuditPlan } from 'src/app/audit-management/models/audit-plan';
import { Kri } from 'src/app/kri-lulu/models/risk-monitoring';
import { AuditReportService } from '../../service/audit-report.service';
import { DialogCloseResult, DialogRef, DialogService } from '@progress/kendo-angular-dialog';
import { AddFindingsFormComponent } from '../add-findings-form/add-findings-form.component';
import { ReportApprovalRejectCommonComponent } from '../../report-approval-reject-common/report-approval-reject-common.component';
import { JwtHelperService } from '@auth0/angular-jwt';

@Component({
  selector: 'grc-view-all-findings-with-add',
  templateUrl: './view-all-findings-with-add.component.html',
  styleUrls: ['./view-all-findings-with-add.component.scss'],
  providers: [DatePipe]
})
export class ViewAllFindingsWithAddComponent {
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  selectableSettings: SelectableSettings;
  public rowSelection: any[] = [];
  public gridData: any[];
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public gridView: any[];
  public showDeleteConfirmationDialog: boolean = false;
  public showBatchDeleteConfirmationDialog: boolean = false;
  public kriIdToDelete: String;
  public auditIdToDelete: String;
  public auditIdActiveStatus: String;
  public kriNameToDelete: String;
  public kri: Kri;
  public audit: AuditPlan;
  public loading: boolean = true;
  public minGridHeight = "250px";
  public minGridHeight1 = "80px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public autoId = 0;
  public hasWriteAccess: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public showBtn: boolean = false;
  public showAddBtn: boolean = false;
  public dialogBoxTitle: string = "master.common.take.deactivate";
  public deleteForm: UntypedFormGroup;
  public btnDisable: boolean = false;
  public profileName: any;
  public exportDisable = true;
  public today = new Date();

  public auditPlanSrNo: any;
  public maPlanId: any;
  public desc: any;
  public fy: any;


  rolesLoaded: boolean = false;
  roleAuditee: boolean;
  roleMaker: boolean;

  public dataFrmFindings: any;
  findingsData: any;
  mySelection: any = [];
  public remainingData: any[];
  public isFromViewAll: boolean = true;
  public disableSubmit: boolean = false;
  public current_tab_status: any;

  loadTitle: any = {
    'add-fin': 'Add Findings', 'view-fin': 'View Findings'}

  loadComponent: any = {
      'add-fin': AddFindingsFormComponent
    }
  
  constructor(private datePipe: DatePipe, public auditReportService: AuditReportService, private riskMonitorService: RiskMonitorService, private auditService: AuditService,
    private ewsNotificationService: EwsNotificationService, private dialogService: DialogService,
    private router: Router, private fb: UntypedFormBuilder) {
      // this.auditPlanSrNo = 431;//this.auditService.auditPlan.srNo;
      // this.maPlanId = 331;//this.auditService.auditPlan.masterAuditPlanId;
      // this.desc = this.auditService.auditPlan.desc;
      // this.fy = this.auditService.auditPlan.fy;
      this.dataFrmFindings = this.auditReportService.dataItem;
      if(this.auditReportService.isFromViewAll == false) {
        this.isFromViewAll = this.auditReportService.isFromViewAll;
      }
      this.current_tab_status = this.auditReportService.current_tab_status;
      console.log("this.dataFrmFindings: "+this.dataFrmFindings);
    }
    
  ngOnInit(): void {
    if(this.isFromViewAll) {
      this.getViewAllFindings();
    } else {
      this.getAllFindings();
    }
    this.getScreenSize();
    this.allData = this.allData.bind(this);
    this.checkAuditee();
    this.setSelectableSettings();
    this.gridView = this.gridData;
    this.profileName = sessionStorage.getItem("username");
    this.hasWritePermission();
  }

  backToReports() {
    this.auditReportService.reportTabIndex = 2;
    this.router.navigate(["/side-navbar", "audit-engagement-planning"], {});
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

  public getViewAllFindings() {
    this.loading = true;
    this.gridData = [];
    this.remainingData = [];
    let iapSrNo;
    if(this.auditReportService.iapSrNo) {
      iapSrNo = this.auditReportService.iapSrNo;
    }
    this.auditReportService.getListViewAllFindings(iapSrNo).subscribe(res => {
        if (res && res.result && res.result.length > 0) {
          // If data exists
          this.gridData = res.result.map(item => ({
            ...item.findingDetails,
            isActive: item.findingDetails.isActive === 'Y',
            reviewerComment: item.reviewerComment
          }));

          this.remainingData = res.result;
          this.exportDisable = this.gridData.length === 0;
          
          if (!this.auditReportService.isFromViewAll) {
            this.showSubmitButton();
          }
        } else {
          // If no data exists
          this.gridData = [];
          this.remainingData = [];
          this.exportDisable = true;
        }
      this.loading = false;
      this.minGridHeight = "120px";
    });
  }

  public getAllFindings() {
    this.loading = true;
    this.gridData = [];

    let findingsId = this.dataFrmFindings.id;
      this.auditReportService.getListOfFindings(findingsId).subscribe(res => {
        if (res && res.result && res.result.length > 0) {
          // If data exists
          this.gridData = res.result.map(item => ({
            ...item.findingDetails,
            isActive: item.findingDetails.isActive === 'Y'
          }));

          this.remainingData = res.result;
          this.exportDisable = this.gridData.length === 0;
          
          if (!this.auditReportService.isFromViewAll) {
            this.showSubmitButton();
          }
        } else {
          // If no data exists
          this.gridData = [];
          this.remainingData = [];
          this.exportDisable = true;
        }
      this.loading = false;
      this.minGridHeight = "120px";
    });
  }

  public removeHandler(dataItem) {
    let title: any;
     if(dataItem.isActive == true) {
      this.auditIdActiveStatus = 'Y';
      title = 'Deactivate';
    } else {
      this.auditIdActiveStatus = 'N';
      title = 'Activate';
    }
      const dialogRef: DialogRef = this.dialogService.open({
        title: title,
        content: ReportApprovalRejectCommonComponent,
        width: "40%"
      })
      const info = dialogRef.content.instance as ReportApprovalRejectCommonComponent;
      info.label = title == 'Deactivate' ? 'Are you sure you want to drop this finding ? It will not be available for future entries' : 'Are you sure you want to activate this finding ?';
      info.riskId = dataItem.id;
      info.title = title == 'Deactivate' ? 'Deactivate' : 'Activate';
      info.fromMaker=this.roleMaker ? true : false;
      // info.tab = this.pathurl[this.currentStep];
      dialogRef.result.subscribe((result) => {
        if (result == 'Success') {
          this.getViewAllFindings();
        }
        if (result instanceof DialogCloseResult) {
          console.log("close");
          this.getViewAllFindings();
        }
      });
  
    }

  public setSelectableSettings(): void {
    this.selectableSettings = {
      checkboxOnly: true,
      mode: 'multiple',
      enabled: true
    };
  }
  get headerImageUrl(): string {
    return 'assets/images/admo.png' + '?timestamp=' + Date.now();
  }
  public onSelectedKeysChange(selectedKeys: any[]) {
    this.rowSelection = selectedKeys;
    if (this.rowSelection.length > 0) {
      this.showAddBtn = true;
    } else {
      this.showAddBtn = false;
    }
  }

  public rowSelectionKey(context: RowArgs): string {
    return context.dataItem;
  }

  onCanceBtnClick() {
    this.rowSelection = [];
    this.showAddBtn = false;
  }

  

  /**changes the grid width based on screen size**/
  @HostListener('window:resize', ['$event'])
  public getScreenSize(_event?) {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }

  public onFilter(inputValue: string): void {
    this.gridData = process(this.gridData, {
      filter: {
        logic: "or",
        filters: [
          {
            field: 'masterAuditPlanId',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'desc',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'status',
            operator: 'contains',
            value: inputValue
          }
          // {
          //   field: 'riskType',
          //   operator: 'contains',
          //   value: inputValue
          // }
        ],
      }
    }).data;

    this.dataBinding.skip = 0;
  }

  public hasWritePermission() {
    let roles = ["ROLE_CKRI_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public sort: SortDescriptor[] = [{
    field: 'obsUniqueId',
    dir: 'asc'
  }];

  /**adds all pages data in exported excel**/
  public allData(): ExcelExportData {
    const result: ExcelExportData = {
      data: process(this.gridData, { filter: this.filters, sort: this.sortDescriptor }).data
    };
    return result;
  }
  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }

  /**called whenever filter is applied on grid 
   * and returns all filter descriptors**/
  public onFilterChange(event) {
    this.filters = event;
  }

  /**called whenever sorting is applied on grid 
   * and returns all SortDescriptor array**/
  public onSortChange(event) {
    this.sortDescriptor = event;
  }
  /**show tooltip**/
  public showTooltip(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir.toggle(element);
    } else {
      this.tooltipDir.hide();
    }
  }

  // public isCheckboxDisabled = (dataItem: any, rowIndex: number): boolean => {
  //   return dataItem.findingsAvailable === true;
  // };

  public isCheckboxDisabled = (dataItem: any, rowIndex: number): boolean => {
    return dataItem.findingsAvailable === true;
  };

  public addInfo(compString: string, dataItem?: any) {
        
        let action_title = this.loadTitle[compString];

        if (dataItem) {
          // Single-row click
          action_title += ' - ' + (dataItem.findingId);
        }
        const dialogRef: DialogRef = this.dialogService.open({
          title: action_title,
          content: this.loadComponent[compString],
          width: "80%"
    
        });
    
        const componentRef = dialogRef.content.instance as AddFindingsFormComponent;
        let selectedObsIds: number[] = [];

        const match = this.remainingData.find(
          (r: any) => r.findingDetails?.findingId === dataItem.findingId
        );

        if (match?.observationDetails) {
          selectedObsIds = [match.observationDetails.id]; // just match.observationDetails.id if API expects single value
        }
        componentRef.info = {
          findingsAvailable: this.dataFrmFindings.findingsAvailable,
          riskDetails: { id: this.dataFrmFindings?.id },
          observationIds: selectedObsIds,
          compString: compString
        };
        
        componentRef.status = "Pending";
        componentRef.roleAuditee = this.roleAuditee;
        dialogRef.result.subscribe((result) => {
          this.onCanceBtnClick();
          this.getAllFindings();
          if (result instanceof DialogCloseResult) {
            console.log("close");
          }
        });
    
      // }
  }

  showSubmitButton(): boolean {
    // if (this.isFromViewAll) return false;
    if(this.auditReportService.current_tab_status == 'AUDITING_COMPLETED') {
      this.disableSubmit = true;
    } else {
      this.disableSubmit = this.gridData?.every(f => !f.sharePointLink || !f.agreedActionPlan || !f.deadline);
    }
    return this.disableSubmit;
  }

  submit_review(path) {
    let notification_msg = '';
    let selectedObsIds = [];
    if(path == 'submit') {
      notification_msg = 'The review was submitted successfully';
      // send all row risk IDs
      this.remainingData.forEach(r => {
        if (r?.riskDetails?.id) selectedObsIds.push(r.riskDetails.id);
      });
      // this.remainingData.forEach(
      //   (r: any) => {
      //     if(r.riskDetails?.id) {
      //       selectedObsIds.push(r.riskDetails?.id);
      //     }
      //   }
      // );
    } 
    
    let url = `api/rcm/finding/${path}`
    this.auditReportService.submitReview(url, selectedObsIds).subscribe((res: any) => {
      if(res && res['status']){
        this.ewsNotificationService.showNotification(notification_msg);
        this.current_tab_status = 'COMPLETED';
        this.disableSubmit = true;
      }
    },err=>{
      // console.log(err)
      this.ewsNotificationService.showErrorNotification(err.error.errorMsg)
    })
  }

  onAuditeeSubmit() {
    let url = `api/rcm/finding/submit`
    let notification_msg = 'The review was submitted successfully';
    let selectedObsIds = [];
    this.remainingData.find(
      (r: any) => {
        if(r.riskDetails?.id) {
          selectedObsIds = [r.riskDetails?.id];
        }
      }
    );

    this.auditReportService.submitReview(url, selectedObsIds).subscribe((res: any) => {
      if(res && res['status']){
        // this.current_tab_status = '';
        this.ewsNotificationService.showNotification(notification_msg);
        this.disableSubmit = true;
        // this.statusCheck.emit('reload')
      }
      // this.mySelection = []
      // this.loadGrid()
    },err=>{
      // console.log(err)
      this.ewsNotificationService.showErrorNotification(err.error.errorMsg);
    })
  }

}



