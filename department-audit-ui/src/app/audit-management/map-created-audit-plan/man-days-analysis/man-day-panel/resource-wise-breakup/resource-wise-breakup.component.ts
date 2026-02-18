import { Component, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';


import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { CellCloseEvent, DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { DatePipe } from '@angular/common';
import { AeItem, StgeWiseBkUp } from 'src/app/audit-management/models/master-ap-with-fy';
import { AuditService } from 'src/app/audit-management/services/audit.service';
import { FormControl, FormGroup } from '@angular/forms';
import { AuditPlan } from 'src/app/audit-management/models/audit-plan';

interface ManDayRow {
    srNo?: string;
    aeid: string;
    auditableString: string;
    iad: number;
    ias: number;
    consultant: number;
    totalStageValue: number
  }


@Component({
  selector: 'grc-resource-wise-breakup',
  templateUrl: './resource-wise-breakup.component.html',
  styleUrls: ['./resource-wise-breakup.component.scss'],
  providers: [DatePipe]
})

export class ResourceWiseBreakupComponent {
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @Output()  statusDropdown= new EventEmitter<any>();

  selectableSettings: SelectableSettings;
  public rowSelection: any[] = [];
  // public gridData: StgeWiseBkUp[];
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public gridView: any[];
  public loading: boolean = true;
  public minGridHeight = "250px";
  public maxGridWidth = "940px";
  public skip = 0;
  public pageSize = 10;
  public autoId = 0;
  public hasWriteAccess: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public btnDisable: boolean = false;
  public profileName: any;
  public today = new Date();
  public exportDisable = true;
 
  public auditPlanSrNo: any;
  public fy: any;
  public finYr: any;
  public currentYear: any;

  public showSavebtn: boolean = false;
  public showEditbtn: boolean = false;
  public isEditable = false;
  public isTotalEditable = false;
  public isDisBtn: boolean = false;

  public estimatedMandays: number = 0;
  public iadTotal: number = 0;
  public iasTotal: number = 0;
  public consultantTotal: number = 0;

  public allowedIadTotal: number = 0;
  public allowedIasTotal: number = 0;
  public allowedConsultantTotal: number = 0;

  public remarks: string = '';
  public remarksSrNo: number = null;

  // gridData: ManDayRow[] = [];

  // errorMap: { [aeid: string]: string } = {};
  columnError: string | null = null;
  // errorMap: {
  //   [aeid: string]: {
  //     [field: string]: string;
  //   } } = {};

  isAuditMakerR: boolean = false;
  isAuditMakerW: boolean = false;

  isAuditCheckerR: boolean = false;
  isAuditCheckerW: boolean = false;
  auditPlanData: AuditPlan;

  gridData: any[] = [];
  dynamicColumns: string[] = [];
  columnTotals: { [key: string]: number } = {};
  errorMap: any = {};
  allowedTotals: { [key: string]: number } = {};


  constructor(private datePipe: DatePipe, private auditService: AuditService,
    private ewsNotificationService: EwsNotificationService) {
      this.auditPlanData = this.auditService.auditPlan;
      this.getScreenSize();
      this.allData = this.allData.bind(this);
    }

    ngOnInit(): void {
      this.loading = true;
      this.profileName = sessionStorage.getItem("username");
      this.auditPlanSrNo = this.auditService.auditPlan.srNo;
      this.fy = this.auditService.maFy;
      this.finYr = this.auditService.auditPlan.fy;
      this.getTotalOfStgWiseBrkp();
      this.setSelectableSettings();
      this.getRsrWiseData();
      this.gridView = this.gridData;  
      this.enableRoles();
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
    }

  getTotalOfStgWiseBrkp() {
    // this.auditService.getStgWiseBrkpTotal(this.auditPlanSrNo).subscribe(
    //   res => {
    //     this.iadTotal = res.result.iadTotal;
    //     this.iasTotal = res.result.iasTotal;
    //     this.consultantTotal = res.result.remainingManDays
    //     this.estimatedMandays = res.result.stagewiseTotalStageValue;
    // })
    this.auditService.getStgWiseBrkpTotal(this.auditPlanSrNo).subscribe(res => {
    if (res.status === 'Success' && res.result) {
      const result = res.result;

      // 🔹 Top-level totals
      this.estimatedMandays = result.stagewiseTotalStageValue;
      this.consultantTotal = result.remainingManDays;

      // 🔹 Dynamic resource totals (iad, ias, ifs, etc.)
      this.allowedTotals = {};
      result.manDaysAvailablePerResourceDetails.forEach((r: any) => {
        this.allowedTotals[r.columnName] = r.columnValue;
      });
    }
  });
  }

  updateTotal1(dataItem: any): void {
    this.allowedIadTotal = this.iadTotal;
    this.allowedIasTotal = this.iasTotal;
    this.allowedConsultantTotal = this.consultantTotal;

    // First, update current row's consultant based on IAD and IAS
    const aeid = dataItem.aeid;
    const iad = dataItem.iad || 0;
    const ias = dataItem.ias || 0;
    const rowLimit = dataItem.totalStageValue || 0;

    dataItem.consultant = Math.max(0, rowLimit - iad - ias);

    // Clear existing errors
    this.errorMap = {};

    // Recalculate all consultants for all rows to ensure row-level integrity
    let totalIad = 0;
    let totalIas = 0;
    let totalConsultant = 0;

    for (const row of this.gridData) {
      const rIad = Number(row.iad) || 0;
      const rIas = Number(row.ias) || 0;
      const rLimit = row.totalStageValue || 0;
      row.consultant = Math.max(0, rLimit - rIad - rIas);
      const rConsultant = Number(row.consultant) || 0;


      totalIad += rIad;
      totalIas += rIas;
      totalConsultant += rConsultant;

      // Row-wise validation
      const rowTotal = rIad + rIas + row.consultant;
      if (rowTotal > rLimit) {
        this.errorMap[row.aeid] = {
          total: `Row total (${rowTotal}) exceeds limit (${rLimit})`
        };
      }
    }

    // Column-wise validations
    for (const row of this.gridData) {
      const id = row.aeid;
      if (!this.errorMap[id]) this.errorMap[id] = {};

      if (totalIad > this.allowedIadTotal) {
        this.errorMap[id]['iad'] = `IAD total (${totalIad}) exceeds allowed (${this.allowedIadTotal})`;
      }
      
      if (totalIas > this.allowedIasTotal) {
        this.errorMap[id]['ias'] = `IAS total (${totalIas}) exceeds allowed (${this.allowedIasTotal})`;
      }

      if (totalConsultant > this.allowedConsultantTotal) {
        this.errorMap[id]['consultant'] = `Consultant total (${totalConsultant}) exceeds allowed (${this.allowedConsultantTotal})`;
      }
    }
    this.isDisBtn = Object.values(this.errorMap).some(err => Object.keys(err).length > 0);

    // Optionally update final totals on the UI if needed
    // this.iadTotal = totalIad;
    // this.iasTotal = totalIas;
    // this.consultantTotal = totalConsultant;
    // this.estimatedMandays = totalIad + totalIas + totalConsultant;
}




validateAll(): void {
  this.errorMap = {};
  let totalIad = 0;
  let totalIas = 0;
  let totalConsultant = 0;

  for (const row of this.gridData) {
    const { aeid, iad = 0, ias = 0, consultant = 0, totalStageValue = 0 } = row;
    const rowTotal = iad + ias + consultant;

    totalIad += iad;
    totalIas += ias;
    totalConsultant += consultant;

    this.errorMap[aeid] = {};
    if (rowTotal > totalStageValue) {
      this.errorMap[aeid]['total'] = `Row total (${rowTotal}) exceeds stage value (${totalStageValue})`;
    }
  }

  for (const row of this.gridData) {
    const aeid = row.aeid;
    if (totalIad > this.allowedIadTotal) {
      this.errorMap[aeid]['iad'] = `IAD total (${totalIad}) exceeds allowed (${this.allowedIadTotal})`;
    }
    if (totalIas > this.allowedIasTotal) {
      this.errorMap[aeid]['ias'] = `IAS total (${totalIas}) exceeds allowed (${this.allowedIasTotal})`;
    }
    if (totalConsultant > this.allowedConsultantTotal) {
      this.errorMap[aeid]['consultant'] = `Consultant total (${totalConsultant}) exceeds allowed (${this.allowedConsultantTotal})`;
    }
  }
}



calculateColumnTotals(): void {
  this.iadTotal = 0;
  this.iasTotal = 0;
  this.consultantTotal = 0;

  for (const row of this.gridData) {
    this.iadTotal += row.iad || 0;
    this.iasTotal += row.ias || 0;
    this.consultantTotal += row.consultant || 0;
  }

  // Column-level validation
  const totalAllowed = this.estimatedMandays;
  if (this.iadTotal + this.iasTotal + this.consultantTotal > totalAllowed) {
    this.columnError = `Total column-wise man-days exceed estimated value of ${totalAllowed}`;
  } else {
    this.columnError = null;
  }
}


  getTotal(field: string): number {
    return this.gridData.reduce((acc, item) => acc + (item[field] || 0), 0);
  }

  onEdit(): void {
    this.isEditable = true;
    this.exportDisable = true;
  }

  onCancel(): void {
    this.isEditable = false;
    this.exportDisable = false;
  }
    
  public getRsrWiseData() {
    this.loading = true;
    this.auditService.getRsrWiseBrkUpData(this.auditPlanSrNo, this.finYr).subscribe(
      res => {
        // this.gridData = [];
        this.gridData = res.result.map( row => {
          // const totalValue = row.stageWiseBreakUp?.totalStageValue ?? 0;
          //   return {
          //     ...row,
          //     totalStageValue: totalValue,
          //     iad: row.iad || 0,
          //     ias: row.ias || 0,
          //     consultant: row.consultant || 0
          //   }
          // }
          const base: any = {
              srNo: row.srNo ?? null,
              aeid: row.aeid,
              auditableString: row.auditableString,
              totalStageValue: row.stageWiseBreakUp?.totalStageValue || 0,
              consultant: row.consultant || 0,
              // preserve the nested details so we can read srNo later
              resourceWiseBreakUpDetails: row.resourceWiseBreakUpDetails?.map((d: any) => ({ ...d })) || []
            };
            // still expose each column as a direct property for grid binding
            row.resourceWiseBreakUpDetails?.forEach((r: any) => {
              base[r.columnName] = r.columnValue;
            });
            return base;
          });

          this.dynamicColumns = Array.from(
            new Set(res.result.flatMap(r => r.resourceWiseBreakUpDetails.map((d: any) => d.columnName)))
          );

        this.updateTotal();
        this.exportDisable = false;
        this.loading = false;
      },
      err => {
        this.ewsNotificationService.showErrorNotification("Error while loading Resource data");
        this.loading = false;
      },
      () => {
        this.loading = false;
        this.minGridHeight = "120px";
        this.maxGridWidth = "940px";
      }
    );
  }


  updateTotal(changedRow?: any, changedCol?: string) {
    // normalize & recalc consultant per row
    this.gridData.forEach(row => {
      let used = 0;
      this.dynamicColumns.forEach(col => {
        row[col] = Number(row[col]) || 0;
        used += row[col];
      });
      row.consultant = Math.max(0, row.totalStageValue - used);
    });

    // totals
    this.columnTotals = {};
    this.dynamicColumns.forEach(col => {
      this.columnTotals[col] = this.gridData.reduce((sum, r) => sum + (r[col] || 0), 0);
    });
    this.columnTotals['consultant'] = this.gridData.reduce((s, r) => s + (r.consultant || 0), 0);

    // validations
    this.errorMap = {};
    this.gridData.forEach(row => {
      const total = this.dynamicColumns.reduce((s, c) => s + row[c], 0) + row.consultant;
      if (total > row.totalStageValue) {
        this.errorMap[row.aeid] = { total: `Row total ${total} > allowed ${row.totalStageValue}` };
      }
    });
    Object.keys(this.allowedTotals).forEach(col => {
      if (this.columnTotals[col] > this.allowedTotals[col]) {
        this.gridData.forEach(r => {
          if (!this.errorMap[r.aeid]) this.errorMap[r.aeid] = {};
          // this.errorMap[r.aeid][col] = `${col} total exceeds ${this.allowedTotals[col]}`;
          this.errorMap[r.aeid][col] = `${col.toUpperCase()} total ${this.columnTotals[col]} > allowed ${this.allowedTotals[col]}`;
        });
      }
    });

    // 🔹 consultant column validation
  if (this.columnTotals['consultant'] > this.consultantTotal) {
    this.gridData.forEach(r => {
      if (!this.errorMap[r.aeid]) this.errorMap[r.aeid] = {};
      this.errorMap[r.aeid]['consultant'] =
        `Consultant total ${this.columnTotals['consultant']} > allowed ${this.consultantTotal}`;
    });
  }

  // 🔹 NEW: immediate validation for the changed cell (now using errorMap)
  if (changedRow && changedCol) {
    const totalForCol = this.columnTotals[changedCol];
    const allowed = this.allowedTotals[changedCol];
    if (allowed !== undefined && totalForCol > allowed) {
      if (!this.errorMap[changedRow.aeid]) this.errorMap[changedRow.aeid] = {};
      this.errorMap[changedRow.aeid][changedCol] =
        `${changedCol.toUpperCase()} total ${totalForCol} > allowed ${allowed}`;
    }
  }

  // 🔹 disable Save if any errors
  this.isDisBtn = Object.keys(this.errorMap).some(k => Object.keys(this.errorMap[k]).length > 0);
}

setAllowedTotals(resp: any) {
  this.allowedTotals = {};
  resp.result.manDaysAvailablePerResourceDetails.forEach((r: any) => {
    this.allowedTotals[r.columnName] = r.columnValue;
  });
}

  saveAP(): void {
    this.isDisBtn = true;
    this.loading = true;
    // const payload = this.gridData.map(row => ({
    //     srNo: row.srNo || null,
    //     aeid: row.aeid,
    //     iad: row.iad,
    //     ias: row.ias,
    //     consultant: row.consultant,
    //   })
    // );
    const payload = this.gridData.map(row => ({
      srNo: row.srNo ?? null,
      aeid: row.aeid,
      consultant: row.consultant,
      resourceWiseBreakUpDetails: this.dynamicColumns.map(col => {
        const existing = row.resourceWiseBreakUpDetails?.find((d: any) => d.columnName === col);
        return {
          srNo: existing ? existing.srNo ?? null : null,   // preserve existing srNo if present
          columnName: col,
          columnValue: Number(row[col]) || 0
        };
      })
    }));

    console.log('Save Payload:', payload);
    
    this.auditService.saveRsrWiseBrkp(this.auditPlanSrNo, payload).subscribe(
      res => {
        this.getRsrWiseData();
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.savesuccessfully'));
        this.isEditable = false;
              this.statusDropdown.emit("this.effortGap")
        this.exportDisable = this.gridData.length > 0 ? false : true;
        this.loading = false;
        this.isDisBtn = false;
      },
      err => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.errorwhilesaving/updating'));
        this.isEditable = true;
        this.isDisBtn = false;
        this.loading = false;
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
      // this.showCreateBtn = false;
      // this.showBtn = true;
    } else {
      // this.showBtn = false;
      // this.showCreateBtn = true;
    }
  }

  public rowSelectionKey(context: RowArgs): string {
    return context.dataItem;
  }

  onCanceBtnClick() {
    this.rowSelection = [];
  }


  preventNegativeInput(event: KeyboardEvent): void {
    if (event.key === '-' || event.code === 'Minus' || event.key === '+' || event.code === 'Plus') {
      event.preventDefault();
    }
  }

  /**changes the grid width based on screen size**/
  @HostListener('window:resize', ['$event'])
  public getScreenSize(_event?) {
    let width = window.innerWidth;
    // this.maxGridWidth = width - 150 + "px";
  }

  public onFilter(inputValue: string): void {
    this.gridData = process(this.gridData, {
      filter: {
        logic: "or",
        filters: [
          {
            field: 'aeid',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'auditableString',
            operator: 'contains',
            value: inputValue
          }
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
    field: 'aeid',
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
            value: 'Resource-Wise-List',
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
        saveAs(dataUrl, `Resource-Wise-List`);
      });
    }


}



