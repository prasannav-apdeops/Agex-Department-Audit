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
import { AuditPlan } from '../../models/audit-plan';
import { AuditService } from '../../services/audit.service';
import { AnnualAuditPlan } from '../../models/annual-ap';

interface AnnualAuditPlanWithManDays {
    srNo?: string;
    aeid: string;
    auditableString: string;
    mandays: number;
    fy: number;
    q1: string;
    q2: string;
    q3: string;
    q4: string;
}

@Component({
  selector: 'grc-annual-ap-with-mandays',
  templateUrl: './annual-ap-with-mandays.component.html',
  styleUrls: ['./annual-ap-with-mandays.component.scss'],
  providers: [DatePipe]
})

export class AnnualApWithMandaysComponent {
@ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  selectableSettings: SelectableSettings;
  public rowSelection: any[] = [];
  public gridData: AnnualAuditPlanWithManDays[];
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public gridView: any[];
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
  public btnDisable: boolean = false;
  public disSave: boolean = false;
  public profileName: any;
  public exportDisable = true;
  public today = new Date();
  @Input() apId: any 
  @Input() apSrNo: any 
  public auditPlanSrNo: any;
  public fy: any;
  public isEditable: boolean = false;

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
      this.setSelectableSettings();
      this.gridView = this.gridData;
      this.profileName = sessionStorage.getItem("username");
      this.hasWritePermission();
      // this.auditPlanSrNo = this.apSrNo;
      this.auditPlanSrNo = this.auditService.auditPlan.srNo;
      this.fy = this.auditService.auditPlan.fy;
      this.getAnnualPlan();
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

  public getAnnualPlan() {
    this.loading = true;
    // this.gridData = [];
    this.auditService.getAllAPwithMD(this.auditPlanSrNo, this.fy).subscribe(
      res => {
        this.gridData = res.result.map( row => {
          const totalValue = row.stageWiseBreakUp?.totalStageValue ?? 0;
            return {
              ...row,
              mandays: totalValue || 0
            }
          }
        );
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

  public onQuarterChange(quarter: string, value: boolean, dataItem: any): void {
  const newValue = value ? 'Y' : 'N';

  this.gridData.forEach(item => {
    if (item.aeid === dataItem.aeid) {
      const currentVal = item[quarter];

      // Handle first-time undefined/null and regular toggles
      if (currentVal === undefined || currentVal === null || currentVal !== newValue) {
        item[quarter] = newValue;
      }
    }
  });
}


  //  public changeQ4(event, dataItem) {
  //   this.gridData.map( 
  //     item => {
  //       if(item.aeid == dataItem.aeid) {
  //         if(item?.q4 == undefined || null) {
  //             item.q4 =  event ? 'Y' : 'N';
  //           } else if(item.q4 == 'Y') {
  //             item.q4 = 'N';
  //           } else if(item.q4 == 'N') {
  //             item.q4 = 'Y';
  //           }
  //         }
  //       })
  //  }

  onEdit(): void {
    this.isEditable = true;
    this.exportDisable = true;
  }

  onCancel(): void {
    this.isEditable = false;
    this.exportDisable = false;
  }
@Output() emitStatus= new EventEmitter<any>();
  SaveAnnualAP(): void {
    this.disSave = true;
    this.loading = true;
    const payload = this.gridData.map(
      row => ({
        srNo: row.srNo || null,
        aeid: row.aeid,
        fy: row.fy || this.fy,
        q1: row.q1,
        q2: row.q2,
        q3: row.q3,
        q4: row.q4,

      })
    );

    console.log('Save Payload:', payload);
    
    this.auditService.saveAllAPwithMD(this.auditPlanSrNo, payload).subscribe(
      res => {
        this.getAnnualPlan();
        this.emitStatus.emit("success");
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.savesuccessfully'));
        this.exportDisable = this.gridData.length > 0 ? false : true;
        this.loading = false;
        this.isEditable = false;
        this.disSave = false;
      },
      err => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.errorwhilesaving/updating'));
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

  onCanceBtnClick() {
    this.rowSelection = [];
    this.showBtn = false;
    this.showCreateBtn = true;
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
            field: 'aeId',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'auditableString',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'residualRiskRating',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'mandays',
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
            value: 'Annual-Audit-Plan-with-ManDays-List',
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
        saveAs(dataUrl, `Annual-Audit-Plan-with-ManDays-List.xlsx`);
      });
    }
}



