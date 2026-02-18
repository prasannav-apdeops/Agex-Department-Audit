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
    rate: number;
    estimateAmount: number;
    consultant: number;
  }


@Component({
  selector: 'grc-budget-panel',
  templateUrl: './budget-panel.component.html',
  styleUrls: ['./budget-panel.component.scss'],
  providers: [DatePipe]
})

export class BudgetPanelComponent {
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
  public finYr: any;
  public fy: any;
   public currentYear: any;

  public showSavebtn: boolean = false;
  public showEditbtn: boolean = false;
  public isEditable = false;
  public isTotalEditable = false;
  public disSave: boolean = false;

  public estimatedMandays: number = 0;
  public iadTotal: number = 0;
  public iasTotal: number = 0;
  public consultantTotal: number = 0;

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
      this.finYr = this.auditService.auditPlan.fy;
      this.fy = this.auditService.maFy;
      this.getTotalOfStgWiseBrkp();
      this.setSelectableSettings();
      this.getBudgetWiseData();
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
    this.auditService.getStgWiseBrkpTotal(this.auditPlanSrNo).subscribe(
      res => {
        this.iadTotal = res.result.iadTotal;
        this.iasTotal = res.result.iasTotal;
        this.consultantTotal = res.result.remainingManDays
        this.estimatedMandays = res.result.stagewiseTotalStageValue;
    })
  }

  updateEstAmt(dataItem: any): void {
    const calculatedEstAmt = dataItem.consultant * dataItem.rate;
    dataItem.estimateAmount = calculatedEstAmt;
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

  preventNegativeInput(event: KeyboardEvent): void {
    if (event.key === '-' || event.code === 'Minus' || event.key === '+' || event.code === 'Plus') {
      event.preventDefault();
    }
  }
    
  public getBudgetWiseData() {
    this.loading = true;
    this.auditService.getBudgetOutSourceData(this.auditPlanSrNo, this.finYr).subscribe(
      res => {
        // this.gridData = [];
        this.gridData = res.result.map( row => {
          const totalValue = row.resourceBreakUp?.consultant ?? 0;
            return {
              ...row,
              consultant: totalValue || 0
            }
          }
        )
        this.exportDisable = false;
        this.loading = false;
      },
      err => {
        this.ewsNotificationService.showErrorNotification(err?.error?.errorMsg || "Records not found!");
        this.loading = false;
      },
      () => {
        this.loading = false;
        this.minGridHeight = "120px";
        this.maxGridWidth = "940px";
      }
    );
  }
@Output() bos_status=new EventEmitter<any>()
  saveAP(): void {
    this.disSave = true;
    this.loading = true;
    const payload = this.gridData.map(row => ({
        srNo: row.srNo || null,
        aeid: row.aeid,
        rate: row.rate,
        estimateAmount: row.estimateAmount
      })
    );

    console.log('Save Payload:', payload);
    
    this.auditService.saveBudgetOutSourceData(this.auditPlanSrNo, payload).subscribe(
      res => {
        this.getBudgetWiseData();
        this.bos_status.emit({status:true})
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
            value: 'Budget-for-Outsourcing-List',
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
        saveAs(dataUrl, `Budget-for-Outsourcing-List`);
      });
    }


}



