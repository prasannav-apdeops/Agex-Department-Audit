import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { Kri } from '../models/risk-monitoring';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { RiskMonitorService } from '../services/risk-monitor.service';
import { JwtTokenService } from '../../services/jwt-token.service';
import { ExcelExportData, Workbook, WorkbookSheetRow, WorkbookSheetRowCell } from '@progress/kendo-angular-excel-export';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { DatePipe } from '@angular/common';
import { saveAs } from '@progress/kendo-file-saver';

@Component({
  selector: 'grc-update-kri-metrics-lulu',
  templateUrl: './update-kri-metrics-lulu.component.html',
  styleUrls: ['./update-kri-metrics-lulu.component.scss'],
  providers: [DatePipe]
})
export class UpdateKriMetricsLuluComponent implements OnInit {

  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public gridData: Kri[];
  public gridView: any[];
  public showDeleteConfirmationDialog: boolean = false;
  public kriIdToDelete: String;
  public kriNameToDelete: String;

  public kri: Kri;
  public loading: boolean = true;
  public minGridHeight = "250px";
  public maxGridWidth: any;

  public skip = 0;
  public pageSize = 10;
  public today = new Date();
  public autoId = 0;
  public profileName: any;

  public hasWriteAccess: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];

  constructor(private riskMonitorService: RiskMonitorService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router,private datePipe: DatePipe) {
    this.getAllKri();
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }

  ngOnInit(): void {
    this.gridView = this.gridData;
    this.hasWritePermission();
    this.profileName = sessionStorage.getItem("username");
  }

  public getAllKri() {
    this.riskMonitorService.getAllKRIDetails().subscribe(
      res => {
        this.gridData = res.result.filter(res => res.deleteFlag != 'D');
        //this.gridData = res.result;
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


  public viewHandler(kri){
    this.riskMonitorService.kri=kri;
    this.router.navigate(["/side-navbar","map-kri-metrics-lulu"])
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
            field: 'riskId',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'riskName',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'riskDesc',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'riskType',
            operator: 'contains',
            value: inputValue
          }
        ],
      }
    }).data;

    this.dataBinding.skip = 0;
  }

  public sort: SortDescriptor[] = [{
    field: 'kriId',
    dir: 'desc'
  }];

  /**adds all pages data in exported excel**/
  public allData(): ExcelExportData {
    const result: ExcelExportData = {
      data: process(this.gridData, { filter: this.filters, sort: this.sortDescriptor }).data
    };
    return result;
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
 
  
  public hasWritePermission() {
    let roles = ["ROLE_UKRIM_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }
  public onExportItemClick(item) {
    if (item.text == 'PDF') {
      this.gridComponent.saveAsPDF();
    } else if (item.text == 'Excel') {
      this.gridComponent.saveAsExcel();
    }
  }

  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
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
        // Spanned header cell
        {
          value: 'LuLu International Exchange',
          colSpan: 2,
          color: 'black',
          textAlign: 'left',
          fontSize: 18,
          bold: true,
        },
        {
          value: 'KRI Metrics',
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

    //workbook.sheets[0].rows=[...workbook.sheets[0].rows,...legendRows];
    new Workbook(workbook).toDataURL().then((dataUrl: string) => {
        saveAs(dataUrl, `Update-KRI-List.xlsx`);
    });
  }
  get headerImageUrl(): string {
    return 'assets/images/lulu.png' + '?timestamp=' + Date.now();
  }
  
}


