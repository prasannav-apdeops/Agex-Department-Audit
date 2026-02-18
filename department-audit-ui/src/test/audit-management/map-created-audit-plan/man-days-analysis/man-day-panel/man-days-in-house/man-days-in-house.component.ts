import { Component, HostListener, Input, OnInit, ViewChild } from '@angular/core';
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
import { finalize, switchMap, tap } from 'rxjs/operators';
import { AuditPlan } from 'src/app/audit-management/models/audit-plan';

interface ManDayRow {
    srNo?: string;
    snroValue: string;
    desc: string;
    iad: number;
    ias: number;
    total?: number;
    // subRows: []
  }


@Component({
  selector: 'grc-man-days-in-house',
  templateUrl: './man-days-in-house.component.html',
  styleUrls: ['./man-days-in-house.component.scss'],
  providers: [DatePipe]
})

export class ManDaysInHouseComponent {
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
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
   public currentYear: any;

  public showSavebtn: boolean = false;
  public showEditbtn: boolean = false;
  public isEditable = false;

  public effortGap: number = 0;
  public estimatedMandays: number = 0;
  public remarks: string = '';
  public remarksSrNo: number = null;
  

  // gridData: any[] = [];
  response1: any = {};
  gridData: ManDayRow[] = [];

  isAuditMakerR: boolean = false;
  isAuditMakerW: boolean = false;

  isAuditCheckerR: boolean = false;
  isAuditCheckerW: boolean = false;
  auditPlanData: AuditPlan;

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
      this.fy = this.auditService.auditPlan.fy;
      this.getTotalOfStgWiseBrkp();
      this.setSelectableSettings();
      this.gridView = this.gridData;
      this.getInHouse();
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

  dummyInitData() {
    // Dummy initial data
        this.gridData = [
          {srNo: null, snroValue: '1', desc: 'Total Working Days Except Weekends', iad: 0, ias: 0, total: 0 },
          {srNo: null, snroValue: '2', desc: 'Non-Audit Time', iad: 0, ias: 0, total: 0 },
          {srNo: null, snroValue: '3', desc: 'Sub Total', iad: 0, ias: 0, total: 0 },
          {srNo: null, snroValue: '4', desc: 'Remaining Man-Days', iad: 0, ias: 0, total: 0 },
        ];
  }

  getTotalOfStgWiseBrkp() {
    this.auditService.getStgWiseBrkpTotal(this.auditPlanSrNo).subscribe(
      res => {
        this.estimatedMandays = res.result.stagewiseTotalStageValue;
        console.log("this.estimatedMandays: "+this.estimatedMandays);
    })
  }

  updateSummaryRows(): void {
    let iadSum = 0;
    let iasSum = 0;

    // 1st row is special (used for Remaining Man-Days calculation)
    const firstRow = this.gridData[0];
    firstRow.iad = firstRow?.iad || 0;
    firstRow.ias = firstRow?.ias || 0;
    firstRow.total = firstRow.iad + firstRow.ias; // <<< Also update total

    // Rows for Sub Total calculation (excluding 1st row, Sub Total, and Remaining Man-Days rows)
    const rowsForSubtotal = this.gridData.filter((row, index) => 
      index !== 0 && row.desc !== 'Sub Total' && row.desc !== 'Remaining Man-Days'
    );

    // Sum all IAD and IAS from rowsForSubtotal
    for (const row of rowsForSubtotal) {
      // Set to 0 if null/undefined
      row.iad = row.iad || 0;
      row.ias = row.ias || 0;
      row.total = row.iad + row.ias; // <<< Update total for each row

      iadSum += row.iad || 0;
      iasSum += row.ias || 0;
    }

    const subTotal = iadSum + iasSum;

    // Update 'Sub Total' Row
    const subTotalRow = this.gridData.find(row => row.desc === 'Sub Total');
    if (subTotalRow) {
      subTotalRow.iad = iadSum;
      subTotalRow.ias = iasSum;
      subTotalRow.total = subTotal;
    }

    // Update 'Remaining Man-Days' Row
    const remainingRow = this.gridData.find(row => row.desc === 'Remaining Man-Days');
    if (remainingRow) {
      const firstRowTotal = (firstRow?.iad || 0) + (firstRow?.ias || 0); // First row's IAD and IAS
      // const remaining = firstRowTotal - subTotal;

      remainingRow.iad = firstRow?.iad - iadSum; 
      remainingRow.ias = firstRow?.ias - iasSum; 
      remainingRow.total = remainingRow.iad + remainingRow.ias;
      this.effortGap = remainingRow.total - this.estimatedMandays;
      console.log("remainingRow.total: "+remainingRow.total);
      console.log("this.estimatedMandays: "+this.estimatedMandays);
      console.log("this.effortGap: "+this.effortGap);
    }
    this.gridData = [...this.gridData];
    this.gridView = [...this.gridData]; // Refresh the grid
  }


  onCellClose(args: CellCloseEvent): void {
    this.updateSummaryRows();
  }


  isParentRow(item: ManDayRow): boolean {
    return !item.snroValue.includes('.');
  }

//   addParentRow(): void {
//   // Filter out only top-level parent rows (no decimal point in snroValue)
//   const parentRows = this.gridData.filter(row => !row.snroValue.includes('.'));

//   // Determine the next parent number
//   const nextParentNumber = parentRows.length > 0
//     ? Math.max(...parentRows.map(row => +row.snroValue)) + 1
//     : 1;

//   const newParentRow: ManDayRow = {
//     srNo: null,
//     snroValue: nextParentNumber.toString(),
//     desc: 'New Parent',
//     iad: 0,
//     ias: 0,
//     total: 0
//   };

//   // Insert after the last parent and all its sub-rows
//   const lastParent = parentRows[parentRows.length - 3]; // Insert before 'Sub Total'
//   let insertIndex = this.gridData.length;

//   if (lastParent) {
//     // Insert before 'Sub Total' if it exists
//     // const subTotIndex = this.gridData.findIndex(row => row.desc === 'Sub Total');
//     // const insertIndex = subTotIndex > -1 ? subTotIndex : this.gridData.length;
//     const lastParentIndex = this.gridData.indexOf(lastParent);
//     const subRowsOfLastParent = this.gridData.filter(row => row.snroValue.startsWith(`${lastParent.snroValue}.`));
//     if (subRowsOfLastParent.length > 0) {
//       const lastSubRow = subRowsOfLastParent[subRowsOfLastParent.length - 1];
//       insertIndex = this.gridData.indexOf(lastSubRow) + 1;
//     } else {
//       insertIndex = lastParentIndex + 1;
//     }
//   }

//   this.gridData.splice(insertIndex, 0, newParentRow);
//   this.gridData = [...this.gridData]; // Refresh the grid
// }
   /** Add new parent row */
  addParentRow(): void {
    const insertIndex = this.gridData.findIndex(row => row.desc === 'Sub Total');
    const newParent: ManDayRow = {
      snroValue:  (this.gridData.length - 2).toString(),  // Assuming last 2 are Subtotal & Remaining,
      desc: '',
      iad: 0,
      ias: 0,
      total: 0
    };
    this.gridData.splice(insertIndex, 0, newParent);
    this.recalculateSerialNumbers();
  }



  addSubRow(parent: ManDayRow): void {
  const parentIndex = this.gridData.indexOf(parent);

  // Filter sub-rows under this parent
  const subRows = this.gridData.filter(row => row.snroValue.startsWith(`${parent.snroValue}.`));

  // Determine the next sub-row number
  const nextSubNumber = subRows.length + 1;
  const newSnroValue = `${parent.snroValue}.${nextSubNumber}`;

  const newSubRow: ManDayRow = {
    srNo: null,
    snroValue: newSnroValue,
    desc: '',
    iad: 0,
    ias: 0,
    total: 0
  };

  // Insert directly after the last sub-row of this parent
  let insertAt = parentIndex + 1;
  if (subRows.length > 0) {
    const lastSubRow = subRows[subRows.length - 1];
    insertAt = this.gridData.indexOf(lastSubRow) + 1;
  }

  this.gridData.splice(insertAt, 0, newSubRow);
  this.recalculateSerialNumbers();
  this.gridData = [...this.gridData]; // trigger UI update
}

  /** Delete selected row (and children if parent) */
  deleteRow(row: ManDayRow): void {
    const index = this.gridData.indexOf(row);

    if (this.isParentRow(row)) {
      // Remove parent + all its sub-rows
      this.gridData = this.gridData.filter(r => {
        return !(r.snroValue === row.snroValue || r.snroValue.startsWith(`${row.snroValue}.`));
      });
    } else {
      // Only delete sub-row
      this.gridData.splice(index, 1);
    }

    this.recalculateSerialNumbers();
  }


  /** Recalculate S.No after every add/delete */
  recalculateSerialNumbers(): void {
    let parentCounter = 1;
    const newGrid: ManDayRow[] = [];

    // Separate normal rows and fixed rows
    const fixedRows = this.gridData.filter(r => r.desc === 'Sub Total' || r.desc === 'Remaining Man-Days');
    const normalRows = this.gridData.filter(r => r.desc !== 'Sub Total' && r.desc !== 'Remaining Man-Days');

    for (const row of normalRows) {
      if (!row.snroValue.includes('.')) {
        // Parent row
        row.snroValue = `${parentCounter}`;
        newGrid.push(row);

        // Find all sub-rows under this parent
        const subRows = normalRows.filter(r => r.snroValue.startsWith(row.snroValue + '.') && r !== row);
        subRows.forEach((subRow, idx) => {
          subRow.snroValue = `${parentCounter}.${idx + 1}`;
          newGrid.push(subRow);
        });

        parentCounter++;
      }
  }

  // Now assign S.NO. to Sub Total and Remaining
  fixedRows.forEach(row => {
    row.snroValue = `${parentCounter}`;
    newGrid.push(row);
    parentCounter++;
  });

  this.gridData = [...newGrid];
  this.gridView = [...newGrid];
}

  isSummaryRow(dataItem: any): boolean {
    return dataItem?.desc === 'Sub Total' || dataItem?.desc === 'Remaining Man-Days';
  }

  getTotal(row: ManDayRow): number {
    return (row.iad || 0) + (row.ias || 0);
  }

  grandTotal(): number {
    return this.gridData.reduce((sum, row) => sum + this.getTotal(row), 0);
  }

  onEdit(): void {
    this.isEditable = true;
    this.exportDisable = true;
  }

  onCancel(): void {
    this.isEditable = false;
    this.exportDisable = false;
  }

  isNonEditableRow(dataItem: any): boolean {
    const nonEditableRows = ['Non-Audit Time', 'Total Working Days Except Weekends'];
    return nonEditableRows.includes(dataItem.desc?.trim());
  }

  preventNegativeInput(event: KeyboardEvent): void {
    if (event.key === '-' || event.code === 'Minus' || event.key === '+' || event.code === 'Plus') {
      event.preventDefault();
    }
  }
    
  // public getInHouse() {
  //   this.loading = true;
  //   this.auditService.getInHouseData(this.auditPlanSrNo).subscribe(
  //     res => {
  //       this.gridData = [];
  //       this.gridData = res.result.manDaysAvailablePerResources;//.filter(res => res.deleteFlag != 'D');
  //       this.remarks = res.result.remarks;
  //       this.remarksSrNo = res.result.srNo;
  //       this.exportDisable = false;
  //       this.gridData = [...this.gridData];
  //       this.gridView = [...this.gridData];
  //       console.log(this.gridData.toString());
  //       this.recalculateSerialNumbers();
  //       this.updateSummaryRows();
  //       this.loading = false;
  //     },
  //     err => {
  //       if(err?.error?.status == 'Failed' || err?.error?.errorMsg == "Records not found / empty") {
  //         this.dummyInitData();
  //         this.ewsNotificationService.showNotification(err?.error?.errorMsg);
  //       }
  //       this.loading = false;
  //     },
  //     () => {
  //       this.loading = false;
  //       this.minGridHeight = "120px";
  //       this.maxGridWidth = "940px";
  //     }
  //   );
  // }
    public getInHouse(): void {
        this.setLoading(true);

        this.auditService.getInHouseData(this.auditPlanSrNo).pipe(
          tap(res => this.processInHouseData(res)),
          switchMap(() => this.auditService.getStgWiseBrkpTotal(this.auditPlanSrNo)),
          tap(res => this.processStagewiseTotal(res)),
          finalize(() => this.setLoading(false))
        ).subscribe({
          error: err => this.handleError(err)
        });
      }

      private setLoading(state: boolean): void {
      this.loading = state;
    }

    private processInHouseData(res: any): void {
      const result = res.result;

      this.gridData = result?.manDaysAvailablePerResources || [];
      this.remarks = result?.remarks || '';
      this.remarksSrNo = result?.srNo || '';
      this.exportDisable = false;

      this.recalculateSerialNumbers();
      this.gridData = [...this.gridData];
      this.gridView = [...this.gridData];
    }

    private processStagewiseTotal(res: any): void {
      this.estimatedMandays = Number(res.result?.stagewiseTotalStageValue) || 0;
      this.updateSummaryRows();
    }

    private handleError(err: any): void {
      const status = err?.error?.status;
      const msg = err?.error?.errorMsg;

      if (status === 'Failed' || msg === 'Records not found / empty') {
        this.dummyInitData();
        this.ewsNotificationService.showNotification(msg);
      }

      this.setLoading(false);
    }



  saveAP(): void {
    this.loading = true;
    let manDaysAvailPerRes = [];
    manDaysAvailPerRes = this.gridData.map(row => ({
      srNo: row.srNo || null,
      snroValue: row.snroValue,
      desc: row.desc,
      iad: row.iad,
      ias: row.ias,
      total: row.total,
    }));
    const payload = {
      manDaysAvailablePerResources: manDaysAvailPerRes,
      remarks: this.remarks,
      srNo: this.remarksSrNo || null,
      masterAuditPlanSrno: this.auditPlanSrNo
    } 

    console.log('Save Payload:', payload);
    
    this.auditService.saveInHouseData(this.auditPlanSrNo, payload).subscribe(
      res => {
        this.getInHouse();
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.savesuccessfully'));
        this.isEditable = false;
        this.exportDisable = this.gridData.length > 0 ? false : true;
        this.loading = false;
      },
      err => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.errorwhilesaving/updating'));
        this.isEditable = true;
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
            value: 'Man-Days-In-House-List',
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
        saveAs(dataUrl, `Man-Days-In-House-List`);
      });
    }


}



