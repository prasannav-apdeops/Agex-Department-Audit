import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Kri } from '../../kri-lulu/models/risk-monitoring';
import { RiskMonitorService } from '../../kri-lulu/services/risk-monitor.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';


import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { DatePipe } from '@angular/common';
import { AuditService } from '../services/audit.service';
import { AuditPlan } from '../models/audit-plan';

@Component({
  selector: 'grc-individual-ap-grid',
  templateUrl: './individual-ap-grid.component.html',
  styleUrls: ['./individual-ap-grid.component.scss'],
  providers: [DatePipe]
})
export class IndividualApGridComponent {
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  selectableSettings: SelectableSettings;
  public rowSelection: any[] = [];
  public gridData: AuditPlan[];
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
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public autoId = 0;
  public hasWriteAccess: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public showBtn: boolean = false;
  public showCreateBtn: boolean = true;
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

  constructor(private datePipe: DatePipe,private riskMonitorService: RiskMonitorService, private auditService: AuditService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router, private fb: UntypedFormBuilder) {
    this.auditPlanSrNo = this.auditService.auditPlan.srNo;
    this.maPlanId = this.auditService.auditPlan.masterAuditPlanId;
    this.desc = this.auditService.auditPlan.desc;
    this.fy = this.auditService.auditPlan.fy;
    this.getAllIndividualAudit(this.auditPlanSrNo, this.fy);
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }

  ngOnInit(): void {
    this.enableRoles();
    this.setSelectableSettings();
    this.gridView = this.gridData;
    this.profileName = sessionStorage.getItem("username");
    this.hasWritePermission();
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

  public getAllIndividualAudit(auditPlanSrNo: any, fy: any) {
    this.loading = true;
    this.gridData = [];
    this.auditService.getAllindividualAuditPlans(auditPlanSrNo, fy).subscribe(
      res => {
        this.gridData = res.result;//.filter(res => res.deleteFlag != 'D');
        this.gridData.forEach((element: any, index) => {
          this.gridData[index].active = element.active === 'Y' ? true : false
        });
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
  public onSelectedKeysChange(e) {
    if (this.rowSelection.length > 0) {
      this.showCreateBtn = false;
      this.showBtn = true;
    } else {
      this.showBtn = false;
      this.showCreateBtn = true;
    }
  }

  public rowSelectionKey(context: RowArgs): string {
    return context.dataItem;
  }

  onCanceBtnClick() {
    this.rowSelection = [];
    this.showBtn = false;
    this.showCreateBtn = true;
  }

  public createKri() {
    this.router.navigate(["/side-navbar", "create-master-audit-plan"]);
  }

  public editHandler(event) {
    this.auditService.individualAuditPlan = event.dataItem;
    this.auditService.individualAuditPlan.desc = this.desc;
    this.auditService.individualAuditPlan.masterAuditPlanSrNo = this.auditPlanSrNo;
    this.auditService.fromSideMenu = false;
    this.router.navigate(["/side-navbar", "create-individual-audit"]);
  }

  public mapToIndividualAp(auditPlan) {
    this.router.navigate(["/side-navbar", "create-individual-audit"]);
  }

  public viewHandler(auditPlan) {
    this.auditService.auditPlan = auditPlan;
    this.auditService.individualAuditPlan = auditPlan;
    this.auditService.individualAuditPlan['masterAuditPlansrNo'] = this.auditPlanSrNo;
    this.auditService.individualAuditPlan = auditPlan;
    this.auditService.auditPlan.masterAuditPlanId=this.maPlanId
    this.auditService.individualAuditPlan.desc = this.desc;
    this.auditService.individualAuditPlan.masterAuditPlanSrNo = this.auditPlanSrNo;
    this.router.navigate(["/side-navbar", "audit-engagement-planning"])
    
    // this.router.navigate(["/side-navbar", "rcm-basic"])
  }

  public removeHandler(event) {
    if(event.active == true) {
      this.auditIdActiveStatus = 'Y';
    } else {
      this.auditIdActiveStatus = 'N';
    }
    this.audit = event;
    this.auditIdToDelete = event.srNo;
    //this.kriNameToDelete = event.kriName;
    this.showDeleteConfirmationDialog = true;

    if (event.active == true) {
      this.dialogBoxTitle = "master.common.take.deactivate";
    } else {
      this.dialogBoxTitle = "master.common.take.activate";
    }
    this.showDeleteConfirmationDialog = true;
    this.createDeleteForm();
  }
  public closeDeleteConfirmationDialog() {
    this.showDeleteConfirmationDialog = false;
  }

  public closeBatchDeleteConfirmationDialog() {
    this.showBatchDeleteConfirmationDialog = false;
  }
  public cancelDelete() {
    this.closeDeleteConfirmationDialog();
    this.getAllIndividualAudit(this.auditPlanSrNo, this.fy);
  }

  public DeleteKRI() {
    this.showBatchDeleteConfirmationDialog = true;
  }

  public createDeleteForm() {
    this.deleteForm = this.fb.group({
      remarks: new UntypedFormControl(null, Validators.required),
    });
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
    field: 'masterAuditPlanId',
    dir: 'desc'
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

    /**method softdeletes Department from both backend and front end**/
    public removeKri() {
     
       let auditIDd = this.auditIdToDelete;
       let obj = {
         srNo: auditIDd,
         remark: this.deleteForm.get('remarks').value
       }
      
      if (this.deleteForm.valid) {
        if (this.auditIdActiveStatus == "Y") {
          this.btnDisable = true;
          this.auditService.inactiveIAP(obj).subscribe(
            (res) => {
              this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('individual.audit.Deactivated'));
              this.btnDisable = false;
              this.getAllIndividualAudit(this.auditPlanSrNo, this.fy);
            },
            (error) => {
              this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('individual.audit.Deactivated.error'));
            },
            () => {
              this.closeDeleteConfirmationDialog()
            });
        } else {
          this.btnDisable = true;
          this.auditService.activeIAP(obj).subscribe(
            (res) => {
              this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('individual.audit.Activated'));
              this.btnDisable = false;
              this.getAllIndividualAudit(this.auditPlanSrNo, this.fy);
            },
            (error) => {
              this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('individual.audit.Activated.error'));
            },
            () => {
              this.closeDeleteConfirmationDialog()
            });
        }
      }
      else {
        this.deleteForm.markAllAsTouched();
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
            value: 'Individual-Audit-Plan-List',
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
        saveAs(dataUrl, `Individual-Audit-Plan-List.xlsx`);
      });
    }

    public mapHandler(auditPlan) {
    this.auditService.auditPlan = auditPlan;
    this.auditService.individualAuditPlan = auditPlan;
    this.auditService.individualAuditPlan['masterAuditPlansrNo'] = this.auditPlanSrNo;
    this.auditService.individualAuditPlan = auditPlan;
    this.auditService.auditPlan.masterAuditPlanId=this.maPlanId
    this.auditService.individualAuditPlan.desc = this.desc;
    this.auditService.individualAuditPlan.masterAuditPlanSrNo = this.auditPlanSrNo;
    this.router.navigate(["/side-navbar", "audit-engagement-planning"])
    
    // this.router.navigate(["/side-navbar", "rcm-basic"])
  }
}



