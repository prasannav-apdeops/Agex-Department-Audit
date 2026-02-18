import { Component, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';


import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { DatePipe } from '@angular/common';
import { AeItem, StgeWiseBkUp } from 'src/app/audit-management/models/master-ap-with-fy';
import { AuditService } from 'src/app/audit-management/services/audit.service';
import { FormControl, FormGroup } from '@angular/forms';
import { AuditPlan } from 'src/app/audit-management/models/audit-plan';


@Component({
  selector: 'grc-stage-wise-breakup',
  templateUrl: './stage-wise-breakup.component.html',
  styleUrls: ['./stage-wise-breakup.component.scss'],
  providers: [DatePipe]
})

export class StageWiseBreakupComponent {
@ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @Output() public statusDropdown=new EventEmitter<Number>()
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
  public disSave: boolean = false;
  public profileName: any;
  public today = new Date();
  public exportDisable = true;
 
  public auditPlanSrNo: any;
  public finYr: any;
  
  public showSavebtn: boolean = false;
  public showEditbtn: boolean = false;
  public isEditable = false;

  gridData: any[] = [];
  response1: any = {};
  public stageKeys: string[] = ['Planning', 'FieldWork', 'Reporting', 'QPR', 'GRC'];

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
      this.profileName = sessionStorage.getItem("username");
      this.auditPlanSrNo = this.auditService.auditPlan.srNo;
      this.finYr = this.auditService.auditPlan.fy;
      this.enableRoles();
      this.getStgWiseData();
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
    
    public getStgWiseData() {
      this.loading = true;
      // this.gridData = [];
      this.auditService.getAllStgWiseBrkp(this.auditPlanSrNo, this.finYr).subscribe(
        res => {
          // Build grid rows with empty stages
              this.gridData = res.result.map(item => {
                const stageDetails = item.stageDetails?.length
                  ? item.stageDetails
                  : this.createEmptyStageDetails();

                return {
                  ...item,
                  stageDetails,
                  total: stageDetails.reduce((sum, s) => sum + (s.stageValue || 0), 0)
                };
              });
              let checkStageWiseData:boolean=false;
              res.result.forEach((ele:any)=>{
                if(!ele.stageDetails){
                  checkStageWiseData=true;
                }
              })
              
        this.loading = false;
        this.exportDisable = this.gridData.length > 0 ? false : true;
        // this.isEditable = true;
        let total=this.getGrandTotal()
        if(checkStageWiseData){
                this.statusDropdown.emit(0);
              } else{
        this.statusDropdown.emit(total);
              }
      },
      err => {
        //this.ewsNotificationService.showErrorNotification("Error while loading KRI data");
        this.loading = false;
      },
      () => {
        this.loading = false;
        this.minGridHeight = "120px";
        this.maxGridWidth = "940px";
      }
    );
  }

  // Returns an array of stage detail objects
  createEmptyStageDetails(): any[] {
    return this.stageKeys.map(key => ({
      stageKey: key,
      stageValue: 0,
      srNo: null
    }));
  }

  editAP(): void {
    this.isEditable = true;
    this.exportDisable = true;
  }
  
  onCancel(): void {
    this.isEditable = false;
    this.exportDisable = false;
  }

  saveAP(): void {
    this.loading = true;
    this.disSave = true;
    const payload = this.gridData.map(row => ({
      srNo: row.srNo || null,
      aeid: row.aeid,
      auditableString: row.auditableString,
      totalStageValue: row.total,
      stageDetails: row.stageDetails.map(stage => ({
        srNo: stage.srNo || null,
        stageKey: stage.stageKey,
        stageValue: stage.stageValue
      }))
    }));

    console.log('Save Payload:', payload);
    
    this.auditService.SaveStgWiseBrkp(this.auditPlanSrNo, payload).subscribe(
      res => {
        // this.gridData = []
        this.getStgWiseData();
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
            value: 'Stage-Wise-Breakup-List',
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
        saveAs(dataUrl, `Stage-Wise-Breakup-List`);
      });
    }



  initializeGridData() {
    const entities = this.response1//[];
    const cleanedData = entities.map(({ stageDetails, ...rest }) => rest);

    return cleanedData.map(e => ({
      ...e,
      ...this.zeroStageValues(),
      total: 0,
      formGroup: this.createFormGroup()
    }));
  }

  zeroStageValues() {
    const obj: any = {};
    this.stageKeys.forEach(key => obj[key] = 0);
    return obj;
  }

  createFormGroup() {
    const group: any = {};
    this.stageKeys.forEach(key => group[key] = new FormControl(0));
    return new FormGroup(group);
  }

  appendResponseData(result: any[]) {
    result.forEach(row => {
      const gridRow = this.gridData.find(g => g.aeid === row.aeid);
      if (gridRow) {
        row.stageDetails.forEach(stage => {
          gridRow[stage.stageKey] = stage.stageValue;
          gridRow.formGroup.get(stage.stageKey)?.setValue(stage.stageValue);
        });
        this.calculateTotal(gridRow);
      }
    });
  }
  onStageValueChange(row: any): void {
    row.total = row.stageDetails.reduce((sum, stage) => sum + (stage.stageValue || 0), 0);
  }

  getStageValue(dataItem: any, stageKey: string): number {
    const stage = dataItem.stageDetails?.find((s: any) => s.stageKey === stageKey);
    return stage ? stage.stageValue : 0;
  }

  updateStageValue(dataItem: any, stageKey: string, newValue: number): void {
    const stage = dataItem.stageDetails?.find((s: any) => s.stageKey === stageKey);
    if (stage) {
      stage.stageValue = newValue;
      this.onStageValueChange(dataItem);
    }
  }

  getStageColumnTotal(stageKey: string): number {
    return this.gridData.reduce((sum, row) => {
      const stage = row.stageDetails?.find((s: any) => s.stageKey === stageKey);
      return sum + (stage?.stageValue || 0);
    }, 0);
  }


  calculateTotal(row: any) {
    row.total = this.stageKeys.reduce((acc, key) => acc + (row[key] || 0), 0);
  }


  getGrandTotal(): number {
    return this.gridData.reduce((sum, row) => sum + (row.total || 0), 0);
  }

  preventNegativeInput(event: KeyboardEvent): void {
    if (event.key === '-' || event.code === 'Minus' || event.key === '+' || event.code === 'Plus') {
      event.preventDefault();
    }
  }
}



