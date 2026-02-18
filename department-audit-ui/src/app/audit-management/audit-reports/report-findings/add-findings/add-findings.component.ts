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

@Component({
  selector: 'grc-add-findings',
  templateUrl: './add-findings.component.html',
  styleUrls: ['./add-findings.component.scss'],
  providers: [DatePipe]
})
export class AddFindingsComponent {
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

  isAuditMakerR: boolean = false;
  isAuditMakerW: boolean = false;

  isAuditCheckerR: boolean = false;
  isAuditCheckerW: boolean = false;

  rolesLoaded: boolean = false;

  public dataFrmFindings: any;
  findingsData: any;
  mySelection: any = [];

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
      console.log("this.dataFrmFindings: "+this.dataFrmFindings);
    }
    
  ngOnInit(): void {
    this.getListOfObs();
    this.getScreenSize();
    this.allData = this.allData.bind(this);
    this.enableRoles();
    this.setSelectableSettings();
    this.gridView = this.gridData;
    this.profileName = sessionStorage.getItem("username");
    this.hasWritePermission();
  }

  backToReports() {
    this.auditReportService.reportTabIndex = 2;
    this.router.navigate(["/side-navbar", "audit-engagement-planning"], {});
  }

  public enableRoles() {
    let mk_R = ["ROLE_RCM_R_MAKER_ERM"];
    let mk_W = ["ROLE_RCM_W_MAKER_ERM"];
    let ch_R = ["ROLE_RCM_R_APPROVER_ERM"];// Approver
    let ch_W = ["ROLE_RCM_W_APPROVER_ERM"];
    this.isAuditMakerR = new JwtTokenService().hasRoles(mk_R);
    this.isAuditMakerW = new JwtTokenService().hasRoles(mk_W);
    this.isAuditCheckerR = new JwtTokenService().hasRoles(ch_R);
    this.isAuditCheckerW = new JwtTokenService().hasRoles(ch_W);
    // this.cdr.detectChanges();
    this.rolesLoaded = true;
  }

  public getListOfObs() {
    this.loading = true;
    this.gridData = [];

    let findingsId = this.dataFrmFindings.id;
    this.auditReportService.getObservationById(findingsId).subscribe(
      res => {
        const { observations, ...rest } = res.result;
        this.findingsData = [rest];
        this.gridData = res.result.observations;
        this.loading = false;
        this.exportDisable = this.gridData.length > 0 ? false : true;
      },
      err => {
        //this.ewsNotificationService.showErrorNotification("Error while loading KRI data");
        this.loading = false;
      },
      () => {
        this.loading = false;
        this.minGridHeight = "120px";
      }
    );
  }

  toggleSelectRow(event: any, dataItem: any) {
    if (event.target.checked) {
      this.rowSelection = [...this.rowSelection, dataItem.obsUniqueId];
    } else {
      this.rowSelection = this.rowSelection.filter(
        id => id !== dataItem.obsUniqueId
      );
    }
    this.showAddBtn = this.rowSelection.length > 0;
  }

  toggleSelectAll(event: any) {
    if (event.target.checked) {
      this.rowSelection = [...this.selectableIds];  // only allowed rows
    } else {
      this.rowSelection = [];
    }
    // ✅ Manually trigger Kendo selection change logic
    this.onSelectedKeysChange(this.rowSelection);
  }

  get selectableIds() {
    return this.gridData
      .filter(x => !x.findingsAvailable)
      .map(x => x.obsUniqueId);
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
  // allow only rows where findingsAvailable = false
  const allowed = this.gridData
  .filter(x => !x.findingsAvailable)
  .map(x => x.obsUniqueId);
    
    // this.rowSelection = selectedKeys;
  this.rowSelection = selectedKeys.filter(k => allowed.includes(k));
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

  public isCheckboxDisabled = (dataItem: any, rowIndex: number): boolean => {
    return dataItem.findingsAvailable === true;
  };

  public addDetail(comp: string, dataItem?: any) {
    // openAction(comp: string, dataItem) {
        // console.log(this.loadComponent[comp])
        let action_title = this.loadTitle[comp];

        if (this.rowSelection.length > 0) {
          // Multi-row selection → map obsUniqueId for each selected row
          const selectedItems = this.gridData.filter(row =>
            this.rowSelection.includes(row.obsUniqueId)   // because rowSelectionKey = row.id
          );
          const obsIds = selectedItems.map(x => x.obsUniqueId);
          action_title += ' - ' + obsIds.join(', ');
        } else if (dataItem) {
          // Single-row click
          action_title += ' - ' + (dataItem.obsUniqueId ?? dataItem.id);
        }
        const dialogRef: DialogRef = this.dialogService.open({
          title: action_title,
          content: this.loadComponent[comp],
          width: "80%"
    
        });
    
        const componentRef = dialogRef.content.instance as AddFindingsFormComponent;
        let selectedObsIds: number[] = [];

        if (this.rowSelection.length > 0) {
          // 👉 multi-row selection case
          selectedObsIds = this.gridData
            .filter(row => this.rowSelection.includes(row.obsUniqueId))   // match by id
            .map(row => row.id) //[...this.rowSelection];
        } else if (dataItem) {
          // 👉 single-row click case
          selectedObsIds = [dataItem.id];
        }
        componentRef.info = {
          findingsAvailable: dataItem?.findingsAvailable ?? false,
          riskDetails: { id: this.dataFrmFindings?.id },
          observationIds: selectedObsIds
        };
        componentRef.status = "Pending"
        dialogRef.result.subscribe((result) => {
          // if (result == 'Success') {
          //   this.loadGrid()
          // }
          this.onCanceBtnClick();
          this.getListOfObs();
          if (result instanceof DialogCloseResult) {
            console.log("close");
          }
        });
  }
}



