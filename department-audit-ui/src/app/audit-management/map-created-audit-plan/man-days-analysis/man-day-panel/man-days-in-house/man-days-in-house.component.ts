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
import { AuditService } from 'src/app/audit-management/services/audit.service';
import { finalize, switchMap, tap } from 'rxjs/operators';
import { AuditPlan } from 'src/app/audit-management/models/audit-plan';

interface ManDayDetail {
  columnName: string;
  columnValue: number;
}

interface ManDayRow {
  srNo?: number | string | null;
  snroValue: string;
  desc: string;
  total?: number;
  manDaysAvailablePerResourceDetails: ManDayDetail[];
  // convenience props (iad, ias, and any dynamic columns) are mirrored onto the object at runtime
}

@Component({
  selector: 'grc-man-days-in-house',
  templateUrl: './man-days-in-house.component.html',
  styleUrls: ['./man-days-in-house.component.scss'],
  providers: [DatePipe]
})
export class ManDaysInHouseComponent implements OnInit {
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;

  @Input() auditPlanSrNo: any;
  @Output() statusDropdown = new EventEmitter<any>();

  // UI / state vars (kept the same names your template expects)
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public exportDisable = true;
  public isEditable = false;
  public disSave = false;
  public loading = true;
  public pageSize = 10;
  public skip = 0;
  public minGridHeight = '250px';
  public maxGridWidth = '940px';
  public sort: SortDescriptor[] = [{ field: 'aeid', dir: 'asc' }];
  public rowSelection: any[] = [];
  public filters: CompositeFilterDescriptor;
  public selectableSettings: SelectableSettings;
  public hasWriteAccess = false;

  public profileName: any;
  public today = new Date();
  public auditPlanData: AuditPlan;
  public fy: any;
  public estimatedMandays = 0;
  public effortGap = 0;
  public remarks = '';
  public remarksSrNo: number = null;

  public gridData: ManDayRow[] = [];
  public gridView: any[] = [];

  // dynamic columns list (field names)
  public dynamicColumns: string[] = ['iad', 'ias']; // default
  // columns array used by *ngFor in template
  public columns: Array<{ field: string; title: string; width?: number }> = [
    { field: 'iad', title: 'IAD (Days)', width: 120 },
    { field: 'ias', title: 'IAS (Days)', width: 120 }
  ];

  public showAddColumnDialog = false;
  public newColumnName = '';

  // roles
  public isAuditMakerR = false;
  public isAuditMakerW = false;
  public isAuditCheckerR = false;
  public isAuditCheckerW = false;

  constructor(
    private datePipe: DatePipe,
    private auditService: AuditService,
    private ewsNotificationService: EwsNotificationService
  ) {
    this.auditPlanData = this.auditService.auditPlan;
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }

  ngOnInit(): void {
    this.loading = true;
    this.profileName = sessionStorage.getItem('username');
    this.auditPlanSrNo = this.auditService.auditPlan.srNo;
    this.fy = this.auditService.auditPlan.fy;
    this.getTotalOfStgWiseBrkp();
    this.setSelectableSettings();
    this.gridView = this.gridData;
    this.getInHouse();
    this.enableRoles();
  }

  /* ---------- Roles ---------- */
  public enableRoles() {
    const mk_R = ['ROLE_RCM_R_MAKER_ERM'];
    const mk_W = ['ROLE_RCM_W_MAKER_ERM'];
    const ch_R = ['ROLE_RCM_R_APPROVER_ERM'];
    const ch_W = ['ROLE_RCM_W_APPROVER_ERM'];
    this.isAuditMakerR = new JwtTokenService().hasRoles(mk_R);
    this.isAuditMakerW = new JwtTokenService().hasRoles(mk_W);
    this.isAuditCheckerR = new JwtTokenService().hasRoles(ch_R);
    this.isAuditCheckerW = new JwtTokenService().hasRoles(ch_W);
  }

  /* ---------- Helpers to mirror details ↔ props ---------- */

  private toTitle(col: string): string {
    return `${col.toUpperCase()} (Days)`;
  }

  // Ensure row.manDaysAvailablePerResourceDetails has entries for all dynamic columns,
  // and mirror them to row[col] convenience props so your template bindings work.
  private ensureRowHasColumns(row: ManDayRow, cols: string[], zeroIfMissing = true): void {
    if (!row.manDaysAvailablePerResourceDetails) row.manDaysAvailablePerResourceDetails = [];
    const present = new Set(row.manDaysAvailablePerResourceDetails.map(d => d.columnName));
    cols.forEach(c => {
      if (!present.has(c) && zeroIfMissing) {
        row.manDaysAvailablePerResourceDetails.push({ columnName: c, columnValue: 0 });
      }
      const found = row.manDaysAvailablePerResourceDetails.find(d => d.columnName === c);
      (row as any)[c] = Number(found ? found.columnValue || 0 : 0);
    });
    // compute total convenience prop if not present
    row.total = cols.reduce((s, c) => s + (Number((row as any)[c]) || 0), 0);
  }

  // After inline edits set onto convenience props (dataItem[col]) call this to sync back to details array
  private syncRowDetailsFromProps(row: ManDayRow): void {
    if (!row.manDaysAvailablePerResourceDetails) row.manDaysAvailablePerResourceDetails = [];
    const ensure = (name: string) => {
      let d = row.manDaysAvailablePerResourceDetails.find(x => x.columnName === name);
      if (!d) {
        d = { columnName: name, columnValue: 0 };
        row.manDaysAvailablePerResourceDetails.push(d);
      }
      d.columnValue = Number((row as any)[name]) || 0;
    };
    this.dynamicColumns.forEach(c => ensure(c));
    // update total
    row.total = this.dynamicColumns.reduce((s, c) => s + (Number((row as any)[c]) || 0), 0);
  }

  private normalizeGridData(): void {
    this.gridData.forEach(r => this.ensureRowHasColumns(r, this.dynamicColumns));
  }

  /* ---------- Dummy init fallback ---------- */
  dummyInitData() {
    this.dynamicColumns = ['iad', 'ias'];
    this.columns = this.dynamicColumns.map(c => ({ field: c, title: this.toTitle(c), width: 120 }));

    this.gridData = [
      {
        srNo: null,
        snroValue: '1',
        desc: 'Total Working Days Except Weekends',
        manDaysAvailablePerResourceDetails: this.dynamicColumns.map(c => ({ columnName: c, columnValue: 0 })),
        total: 0
      },
      {
        srNo: null,
        snroValue: '2',
        desc: 'Non-Audit Time',
        manDaysAvailablePerResourceDetails: this.dynamicColumns.map(c => ({ columnName: c, columnValue: 0 })),
        total: 0
      },
      {
        srNo: null,
        snroValue: '3',
        desc: 'Sub Total',
        manDaysAvailablePerResourceDetails: this.dynamicColumns.map(c => ({ columnName: c, columnValue: 0 })),
        total: 0
      },
      {
        srNo: null,
        snroValue: '4',
        desc: 'Remaining Man-Days',
        manDaysAvailablePerResourceDetails: this.dynamicColumns.map(c => ({ columnName: c, columnValue: 0 })),
        total: 0
      }
    ];

    this.normalizeGridData();
    this.recalculateSerialNumbers();
    this.updateSummaryRows();
    this.loading = false;
    this.exportDisable = this.gridData.length === 0;
  }

  /* ---------- Backend totals ---------- */
  getTotalOfStgWiseBrkp() {
    this.auditService.getStgWiseBrkpTotal(this.auditPlanSrNo).subscribe(
      res => {
        this.estimatedMandays = Number(res?.result?.stagewiseTotalStageValue) || 0;
      },
      () => {
        // ignore
      }
    );
  }

  /* ================== Summary & totals logic (keeps original calculations) ================== */
  updateSummaryRows(): void {
    // Mirror details -> convenience props first
    this.normalizeGridData();

    // Find rows
    const firstRow = this.gridData.find(r => r.desc === 'Total Working Days Except Weekends') || this.gridData[0];
    const subTotalRow = this.gridData.find(r => r.desc === 'Sub Total');
    const remainingRow = this.gridData.find(r => r.desc === 'Remaining Man-Days');

    // Build rowsForSubtotal (exclude firstRow, Sub Total, Remaining)
    const rowsForSubtotal = this.gridData.filter(r => r.desc !== 'Total Working Days Except Weekends' && r.desc !== 'Sub Total' && r.desc !== 'Remaining Man-Days');

    // Reset subTotalRow fields
    if (subTotalRow) {
      this.dynamicColumns.forEach(c => (subTotalRow as any)[c] = 0);
      subTotalRow.total = 0;
    }

    // Sum up into subTotalRow
    rowsForSubtotal.forEach(r => {
      this.dynamicColumns.forEach(c => {
        const v = Number((r as any)[c]) || 0;
        if (subTotalRow) {
          (subTotalRow as any)[c] = Number((subTotalRow as any)[c] || 0) + v;
        }
      });
    });

    if (subTotalRow) {
      this.syncRowDetailsFromProps(subTotalRow);
      subTotalRow.total = this.dynamicColumns.reduce((s, c) => s + (Number((subTotalRow as any)[c]) || 0), 0);
    }

    // Ensure firstRow convenience props and total are accurate
    if (firstRow) {
      // ensure its conveniences reflect details (done by normalize), but recompute total
      firstRow.total = this.dynamicColumns.reduce((s, c) => s + (Number((firstRow as any)[c]) || 0), 0);
      this.syncRowDetailsFromProps(firstRow);
    }

    // Remaining = First - SubTotal per column
    if (remainingRow && firstRow && subTotalRow) {
      this.dynamicColumns.forEach(c => {
        const firstVal = Number((firstRow as any)[c]) || 0;
        const subVal = Number((subTotalRow as any)[c]) || 0;
        (remainingRow as any)[c] = firstVal - subVal;
      });

      this.syncRowDetailsFromProps(remainingRow);
      remainingRow.total = this.dynamicColumns.reduce((s, c) => s + (Number((remainingRow as any)[c]) || 0), 0);
      this.effortGap = (remainingRow.total || 0) - (this.estimatedMandays || 0);
      this.statusDropdown.emit(this.effortGap);
    }

    // Recompute each row total and sync details
    this.gridData.forEach(r => {
      r.total = this.dynamicColumns.reduce((s, c) => s + (Number((r as any)[c]) || 0), 0);
      this.syncRowDetailsFromProps(r);
    });

    this.gridData = [...this.gridData];
    this.gridView = [...this.gridData];
  }

  onCellClose(args: CellCloseEvent | any): void {
    if (args?.dataItem) {
      this.syncRowDetailsFromProps(args.dataItem as ManDayRow);
    }
    this.updateSummaryRows();
  }

  /* ---------- Parent / sub rows / delete ---------- */
  isParentRow(item: any): boolean {
    return !item.snroValue.includes('.');
  }

  addParentRow(): void {
    const insertIndex = this.gridData.findIndex(row => row.desc === 'Sub Total');
    // build a new parent with details array initialized
    const newParent: ManDayRow = {
      srNo: null,
      snroValue: '', // will be recalculated
      desc: '',
      manDaysAvailablePerResourceDetails: this.dynamicColumns.map(c => ({ columnName: c, columnValue: 0 })),
      total: 0
    };

    // Insert before Sub Total if exists, else push
    if (insertIndex >= 0) {
      this.gridData.splice(insertIndex, 0, newParent);
    } else {
      this.gridData.push(newParent);
    }

    // mirror convenience props
    this.ensureRowHasColumns(newParent, this.dynamicColumns);

    this.recalculateSerialNumbers();
    this.updateSummaryRows();
  }

  addSubRow(parent: ManDayRow): void {
    const parentIndex = this.gridData.indexOf(parent);
    const subRows = this.gridData.filter(r => r.snroValue.startsWith(`${parent.snroValue}.`));
    const nextSub = subRows.length + 1;
    const newSnroValue = `${parent.snroValue}.${nextSub}`;

    const newSubRow: ManDayRow = {
      srNo: null,
      snroValue: newSnroValue,
      desc: '',
      manDaysAvailablePerResourceDetails: this.dynamicColumns.map(c => ({ columnName: c, columnValue: 0 })),
      total: 0
    };

    this.ensureRowHasColumns(newSubRow, this.dynamicColumns);

    let insertAt = parentIndex + 1;
    if (subRows.length > 0) {
      const last = subRows[subRows.length - 1];
      insertAt = this.gridData.indexOf(last) + 1;
    }

    this.gridData.splice(insertAt, 0, newSubRow);
    this.recalculateSerialNumbers();
    this.updateSummaryRows();
    this.gridData = [...this.gridData];
  }

  deleteRow(row: ManDayRow): void {
    if (this.isParentRow(row)) {
      this.gridData = this.gridData.filter(r => !(r.snroValue === row.snroValue || r.snroValue.startsWith(`${row.snroValue}.`)));
    } else {
      const idx = this.gridData.indexOf(row);
      if (idx > -1) this.gridData.splice(idx, 1);
    }
    this.recalculateSerialNumbers();
    this.updateSummaryRows();
  }

  recalculateSerialNumbers(): void {
    let parentCounter = 1;
    const newGrid: ManDayRow[] = [];

    const fixedRows = this.gridData.filter(r => r.desc === 'Sub Total' || r.desc === 'Remaining Man-Days');
    const normalRows = this.gridData.filter(r => r.desc !== 'Sub Total' && r.desc !== 'Remaining Man-Days');

    for (const row of normalRows) {
      if (!row.snroValue.includes('.')) {
        row.snroValue = `${parentCounter}`;
        newGrid.push(row);

        const subRows = normalRows.filter(r => r.snroValue.startsWith(row.snroValue + '.') && r !== row);
        subRows.forEach((subRow, idx) => {
          subRow.snroValue = `${parentCounter}.${idx + 1}`;
          newGrid.push(subRow);
        });

        parentCounter++;
      }
    }

    fixedRows.forEach(row => {
      row.snroValue = `${parentCounter}`;
      newGrid.push(row);
      parentCounter++;
    });

    this.gridData = [...newGrid];
    this.gridView = [...newGrid];
  }

  /* ---------- Columns (Add / Remove) ---------- */

  openAddColumnDialog(): void {
    const existingCount = this.dynamicColumns.length;
    if (existingCount >= 5) {
      // alert('Maximum 5 columns allowed.');
      this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal("Maximum 5 columns allowed!"));
      return;
    }
    this.newColumnName = '';
    this.showAddColumnDialog = true;
  }

  onAddColumnDialogClose(): void {
    this.showAddColumnDialog = false;
  }

  confirmAddColumn(): void {
    // limit to 5 columns total (including iad + ias)
    // const existingCount = this.dynamicColumns.length;
    // if (existingCount >= 5) {
    //   // alert('Maximum 5 columns allowed.');
    //   this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal("Maximum 5 columns allowed!"));
    //   return;
    // }

    const desc = this.newColumnName?.trim();
    if (!desc) {
      // alert('Column name is required!');
      this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal("Column name is required!"));
      return;
    }

    const field = desc.toLowerCase().trim().replace(/\s+/g, '_');
    const colTitle = `${desc.toUpperCase()} (Days)`;

    if (this.dynamicColumns.includes(field)) {
      this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal("Column already exists!"));
      return;
    }

    // Add to dynamicColumns
    this.dynamicColumns.push(field);

    // Insert into columns list before total (here we just push, template manages layout)
    this.columns.push({ field, title: colTitle, width: 120 });

    // Add field to every row (ensure details)
    this.gridData.forEach(r => {
      if (!r.manDaysAvailablePerResourceDetails) r.manDaysAvailablePerResourceDetails = [];
      if (!r.manDaysAvailablePerResourceDetails.some(d => d.columnName === field)) {
        r.manDaysAvailablePerResourceDetails.push({ columnName: field, columnValue: 0 });
      }
      (r as any)[field] = 0;
    });

    this.updateSummaryRows();
    this.columns = [...this.columns];
    this.gridData = [...this.gridData];
    // ✅ only close here if successfully added
    this.showAddColumnDialog = false;
  }

  removeColumn(col: any) {
    // protect fixed columns
    if (['srNo', 'desc', 'iad', 'ias', 'total'].includes(col.field)) return;

    // remove column meta and data from each row
    this.columns = this.columns.filter(c => c.field !== col.field);
    this.dynamicColumns = this.dynamicColumns.filter(c => c !== col.field);

    this.gridData.forEach(row => {
      if (row.manDaysAvailablePerResourceDetails) {
        row.manDaysAvailablePerResourceDetails = row.manDaysAvailablePerResourceDetails.filter(d => d.columnName !== col.field);
      }
      delete (row as any)[col.field];
    });

    this.updateSummaryRows();
    this.gridData = [...this.gridData];
  }

  /* ---------- Get totals helpers ---------- */
  isSummaryRow(dataItem: any): boolean {
    return dataItem?.desc === 'Sub Total' || dataItem?.desc === 'Remaining Man-Days';
  }

  getTotal(row: any): number {
    // Sum across dynamicColumns (works for iad/ias or any added dynamic columns)
    return this.dynamicColumns.reduce((s, c) => s + (Number((row as any)[c]) || 0), 0);
  }

  grandTotal(): number {
    return this.gridData.reduce((sum, row) => sum + this.getTotal(row), 0);
  }

  /* ---------- Edit / Cancel ---------- */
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

  /* ---------- Load / Save / API integration ---------- */

  public getInHouse(): void {
    this.setLoading(true);
    this.auditService
      .getInHouseData(this.auditPlanSrNo)
      .pipe(
        tap(res => this.processInHouseData(res)),
        switchMap(() => this.auditService.getStgWiseBrkpTotal(this.auditPlanSrNo)),
        tap(res => this.processStagewiseTotal(res)),
        finalize(() => this.setLoading(false))
      )
      .subscribe({
        error: err => this.handleError(err)
      });
  }

  private setLoading(state: boolean): void {
    this.loading = state;
  }

  private processInHouseData(res: any): void {
    const result = res?.result;
    const rows: ManDayRow[] = result?.manDaysAvailablePerResources || [];

    this.remarks = result?.remarks || '';
    this.remarksSrNo = result?.srNo || null;
    this.exportDisable = false;

    // derive dynamicColumns from union of columnName across all rows (fallback to iad/ias)
    const colSet = new Set<string>();
    rows.forEach(r => (r.manDaysAvailablePerResourceDetails || []).forEach(d => colSet.add(d.columnName)));
    this.dynamicColumns = colSet.size ? Array.from(colSet) : ['iad', 'ias'];

    // ✅ always put iad first, ias second
    const allCols = Array.from(colSet);
    const filtered = allCols.filter(c => c !== 'iad' && c !== 'ias');
    this.dynamicColumns = ['iad', 'ias', ...filtered];

    // build columns meta
    this.columns = this.dynamicColumns.map(c => ({ field: c, title: this.toTitle(c), width: 120 }));

    // ensure each row has details and convenience props
    rows.forEach(r => this.ensureRowHasColumns(r, this.dynamicColumns));

    this.gridData = [...rows];
    this.gridView = [...this.gridData];

    this.recalculateSerialNumbers();
    this.updateSummaryRows();
  }

  private processStagewiseTotal(res: any): void {
    this.estimatedMandays = Number(res?.result?.stagewiseTotalStageValue) || 0;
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
    this.disSave = true;
    this.loading = true;

    // Make sure convenience props are copied into details
    this.gridData.forEach(r => this.syncRowDetailsFromProps(r));

    // Prepare payload in expected shape (manDaysAvailablePerResources with manDaysAvailablePerResourceDetails)
    const manDaysAvailPerRes = this.gridData.map(row => {
      // union of dynamic columns and any names present in row.manDaysAvailablePerResourceDetails
      const detailNames = new Set<string>([...this.dynamicColumns, ...(row.manDaysAvailablePerResourceDetails || []).map(d => d.columnName)]);
      const details: ManDayDetail[] = Array.from(detailNames).map(name => {
        // prefer convenience prop if present
        const propVal = Number((row as any)[name]);
        const d = (row.manDaysAvailablePerResourceDetails || []).find(x => x.columnName === name);
        const columnValue = Number.isFinite(propVal) ? propVal : (d ? Number(d.columnValue || 0) : 0);
        return { columnName: name, columnValue };
      });

      return {
        srNo: row.srNo ?? null,
        snroValue: row.snroValue,
        desc: row.desc,
        total: row.total ?? this.dynamicColumns.reduce((s, c) => s + (Number((row as any)[c]) || 0), 0),
        manDaysAvailablePerResourceDetails: details
      };
    });

    const payload = {
      manDaysAvailablePerResources: manDaysAvailPerRes,
      remarks: this.remarks,
      srNo: this.remarksSrNo ?? null,
      masterAuditPlanSrno: this.auditPlanSrNo
    };

    // call service exactly as you had
    this.auditService.saveInHouseData(this.auditPlanSrNo, payload).subscribe(
      res => {
        this.getInHouse();
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.savesuccessfully'));
        this.isEditable = false;
        this.exportDisable = this.gridData.length > 0 ? false : true;
        this.loading = false;
        this.disSave = false;
      },
      err => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.errorwhilesaving/updating'));
        this.isEditable = true;
        this.disSave = false;
        this.loading = false;
      }
    );
  }

  /* ---------- Misc / UI helpers (copied from your list) ---------- */

  public setSelectableSettings(): void {
    this.selectableSettings = { checkboxOnly: true, mode: 'multiple', enabled: true };
  }

  get headerImageUrl(): string {
    return 'assets/images/admo.png' + '?timestamp=' + Date.now();
  }

  public onSelectedKeysChange(e) {
    // no op - preserve behavior
  }

  public rowSelectionKey(context: RowArgs): string {
    return context.dataItem;
  }

  onCanceBtnClick() {
    this.rowSelection = [];
  }

  @HostListener('window:resize', ['$event'])
  public getScreenSize(_event?) {
    const width = window.innerWidth;
    // optional: update maxGridWidth logic if needed
  }

  public onFilter(inputValue: string): void {
    this.gridData = process(this.gridData as any, {
      filter: {
        logic: 'or',
        filters: [
          { field: 'aeid', operator: 'contains', value: inputValue },
          { field: 'auditableString', operator: 'contains', value: inputValue }
        ]
      }
    }).data as any;
    if (this.dataBinding) this.dataBinding.skip = 0;
  }

  public hasWritePermission() {
    const roles = ['ROLE_CKRI_W_ERM'];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public onFilterChange(event) {
    this.filters = event;
  }

  public onSortChange(event) {
    this.sort = event;
  }

  public showTooltip(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH') && element.offsetWidth < element.scrollWidth) {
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

  public allData(): ExcelExportData {
    const data = process(this.gridData as any, { filter: this.filters, sort: this.sort }).data;
    return { data };
  }

  public onExcelExport(args: any): void {
    args.preventDefault();
    const workbook = args.workbook;
    const rows = workbook.sheets[0].rows;
    const newDate = Date.now();
    const datewithTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss', '+04:00');
    const profileAndDate = `Report Fetched By: ${this.profileName}\nReport Created On: ${datewithTime}`;
    rows.unshift({
      cells: [
        { value: 'Abu Dhabi Media Office', colSpan: 2, color: 'black', textAlign: 'left', fontSize: 18, bold: true },
        { value: 'Man-Days-In-House-List', colSpan: 1, color: 'black', textAlign: 'center', fontSize: 18, bold: true },
        { value: profileAndDate, colSpan: 3, color: 'black', textAlign: 'right', fontSize: 16, bold: true, wrap: true }
      ],
      height: 50
    });
    workbook.sheets[0].rows = [...workbook.sheets[0].rows];
    new Workbook(workbook).toDataURL().then((dataUrl: string) => {
      saveAs(dataUrl, `Man-Days-In-House-List`);
    });
  }

  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }
}
