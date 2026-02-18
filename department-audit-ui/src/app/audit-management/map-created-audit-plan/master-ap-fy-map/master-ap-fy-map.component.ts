import { ChangeDetectorRef, Component, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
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
import { AeItem } from '../../models/master-ap-with-fy';
import { PageChangeEvent } from '@progress/kendo-angular-pager';


@Component({
  selector: 'grc-master-ap-fy-map',
  templateUrl: './master-ap-fy-map.component.html',
  styleUrls: ['./master-ap-fy-map.component.scss'],
  providers: [DatePipe]
})

export class MasterApFYMapComponent {
@ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  selectableSettings: SelectableSettings;
  // public rowSelection: any[] = [];
  public gridData: AeItem[];
  public fiscalYears: string[] = [];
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
  @Input() apFy: any;
  public auditPlanSrNo: any;
  public currentYear: any;
  public requiredYears: any;

  public finYr: any;
  
  public showSavebtn: boolean = false;
  public showEditbtn: boolean = false;

  isAuditMakerR: boolean = false;
  isAuditMakerW: boolean = false;

  isAuditCheckerR: boolean = false;
  isAuditCheckerW: boolean = false;
  auditPlanData: AuditPlan;
  @Output() emitStatus= new EventEmitter<any>();
  constructor(private datePipe: DatePipe, private auditService: AuditService,
    private ewsNotificationService: EwsNotificationService, private cdr: ChangeDetectorRef) {
      this.auditPlanData = this.auditService.auditPlan;
      this.getScreenSize();
      this.allData = this.allData.bind(this);
    }
    
    ngOnInit(): void {
      this.setSelectableSettings();
      this.gridView = this.gridData;
      this.profileName = sessionStorage.getItem("username");
      this.enableRoles();
      let apId1 = this.apId;
      this.auditPlanSrNo = this.apSrNo;
      this.finYr = this.auditService.auditPlan.fy;
      this.currentYear = new Date(this.apFy).getFullYear();
      this.requiredYears = [this.currentYear, this.currentYear + 1, this.currentYear + 2].map(String);
      this.getMasterAp();
  }

  onPageChange(event: PageChangeEvent): void {
    this.skip = event.skip;
    // this.gridData = [...this.gridData];
    // this.gridView = [...this.gridData]; // Refresh the grid
  }

  /**called whenever filter is applied on grid 
   * and returns all filter descriptors**/

  onFilterChange(event) {
    this.filters = event;
    this.skip = 0;
  }

  onSortChange(event) {
    this.sortDescriptor = event;
    this.skip = 0;
  }

  public getMasterAp() {
    this.loading = true;
    // this.gridData = [];
    this.auditService.getAllMAwithFY(this.auditPlanSrNo, this.finYr).subscribe(
      res => {
        this.gridData = res.result;
        const fySet = new Set<string>();
        
        this.gridData = this.gridData.map(ae => {
          if(ae.groupedAeDetails == undefined) {
            let groupedAeDetails = [
                {
                    "srNo": null,
                    "fy": this.currentYear,
                    "active": "N"
                },
                {
                    "srNo": null,
                    "fy": this.currentYear+1,
                    "active": "N"
                },
                {
                    "srNo": null,
                    "fy": this.currentYear+2,
                    "active": "N"
                }
            ];
            return {
                ...ae,
                groupedAeDetails: groupedAeDetails
              };

            } else {
              const existingYears = ae.groupedAeDetails.map((d: any) => d.fy);
              const missingYears = this.requiredYears.filter(
                year => !existingYears.includes(year));
    
              const filledDetails = [
                ...ae.groupedAeDetails,
                ...missingYears.map(year => ({
                  fy: year,
                  active: 'N' // default to Inactive
                }))
              ];
              // Sort details by fiscal year
              // filledDetails.sort((a: any, b: any) => parseInt(a.fy) - parseInt(b.fy));
              return {
                ...ae,
                groupedAeDetails: filledDetails
              };
          }
        });

        this.gridData.forEach(
            ae => {
                ae.groupedAeDetails.forEach((d: any) => {
                  if (d.fy) fySet.add(d.fy);
                });
          });
          this.fiscalYears = Array.from(fySet).sort();//['2026', '2027', '2028'];
          this.loading = false;
        this.exportDisable = this.gridData.length > 0 ? false : true;
        this.showEditbtn = true;
        this.showSavebtn = false;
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

  getDetail(dataItem: any, fy: string): any {
    return dataItem.groupedAeDetails.find((d: any) => d.fy === fy);
  }

  onRadioChange(ae: any, fy: string, value: string): void {
    const detail = ae.groupedAeDetails.find((d: any) => d.fy === fy);
    if (detail) {
      detail.flag = value === 'Inactive' ? undefined : (value === 'Yes' ? 'Y' : 'N');
      detail.active = value === 'Inactive' ? 'N' : undefined;
    }

    // this.gridData = [...this.gridData];
    // this.gridView = [...this.gridData]; // Refresh the grid
    // this.cdr.detectChanges();
  }

  getSelectedValue(detail: any): string {
    if (detail.flag === 'Y') return 'Yes';
    if (detail.flag === 'N') return 'No';
    if (detail.active === 'N') return 'Inactive';
    return '';
  }

  editAP(): void {
    this.showEditbtn = false;
    this.showSavebtn = true;
  }

  saveAP(): void {
    this.disSave = true;
    this.loading = true;
    const result = this.gridData.map(ae => ({
      aeid: ae.aeid,
      // srNo: ae.srNo ? ae.srNo : null,
      groupedAeDetails: ae.groupedAeDetails.map((d: any) => {
        const detail: any = { fy: d.fy };
        detail.srNo = d.srNo;
        if (d.flag !== undefined) detail.flag = d.flag;
        if (d.active !== undefined) detail.active = d.active;
        return detail;
      })
    }));

    console.log('SAVE PAYLOAD:', result);
    this.auditService.saveMAwithFY(this.apSrNo, result).subscribe(
      res => {
        // this.gridData = []
        this.getMasterAp();
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.savesuccessfully'));
        this.emitStatus.emit("success");
        this.showEditbtn = true;
        this.showSavebtn = false;
        this.disSave = false;
        this.exportDisable = this.gridData.length > 0 ? false : true;
        // this.loading = false;
      },
      err => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.errorwhilesaving/updating'));
        this.showEditbtn = false;
        this.showSavebtn = true;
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
  // public onSelectedKeysChange(e) {
    // if (this.rowSelection.length > 0) {
    //   this.showCreateBtn = false;
    //   this.showBtn = true;
    // } else {
    //   this.showBtn = false;
    //   this.showCreateBtn = true;
    // }
  // }

  // public rowSelectionKey(context: RowArgs): string {
  //   return context.dataItem;
  // }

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
            field: 'aeid',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'aeString',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'auditableString',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'residualriskrating',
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
            value: 'MA-with-FY-List',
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
        saveAs(dataUrl, `MA-with-FY-List.xlsx`);
      });
    }
}



