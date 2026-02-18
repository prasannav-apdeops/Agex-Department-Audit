import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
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


@Component({
  selector: 'grc-ap-risk-score-card',
  templateUrl: './ap-risk-score-card.component.html',
  styleUrls: ['./ap-risk-score-card.component.scss'],
  providers: [DatePipe]
})
export class ApRiskScoreCardComponent {
@ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  selectableSettings: SelectableSettings;
  public rowSelection: any[] = [];
  public gridData: AuditPlan[];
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
  public profileName: any;
  public exportDisable = true;
  public today = new Date();

  public finYr: any;

  constructor(private datePipe: DatePipe, private auditService: AuditService,
    private ewsNotificationService: EwsNotificationService) {
    this.finYr = this.auditService.auditPlan.fy;
    this.getAllRiskSummary();
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }

  ngOnInit(): void {
    this.setSelectableSettings();
    this.gridView = this.gridData;
    this.profileName = sessionStorage.getItem("username");
    this.hasWritePermission();
  }

  public getAllRiskSummary() {
    this.loading = true;
    this.gridData = [];

    this.auditService.getAllScoreCardData(this.finYr).subscribe(
      res => {
        this.gridData = res.result;//.filter(res => res.deleteFlag != 'D');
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
            field: 'dgLevel',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'dgOfficeLevel',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'sectorLevel',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'departmentLevel',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'sectionLevel',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'unitLevel',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'total',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'activeManagement',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'continuousreview',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'periodicmontoring',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'nomajorcases',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'residualRiskRating',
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
            value: 'Risk-Score-Card-List',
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
        saveAs(dataUrl, `Risk-Score-Card-List.xlsx`);
      });
    }
}



