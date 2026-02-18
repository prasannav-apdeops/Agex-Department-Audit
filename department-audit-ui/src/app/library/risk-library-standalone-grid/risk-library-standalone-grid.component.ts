import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { Risk, DeleteRisk } from '../models/library';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { RiskLibraryService } from '../services/library.service';
import { JwtTokenService } from '../../services/jwt-token.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { ExcelExportData, Workbook, WorkbookSheetRow, WorkbookSheetRowCell } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'grc-risk-library-standalone-grid',
  templateUrl: './risk-library-standalone-grid.component.html',
  styleUrls: ['./risk-library-standalone-grid.component.scss'],
  providers: [DatePipe]
})
export class RiskLibraryStandaloneGridComponent implements OnInit {

  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  selectableSettings: SelectableSettings;
  public rowSelection: any[] = [];
  public gridData: Risk[];
  public gridView: any[];
  public showDeleteConfirmationDialog: boolean = false;
  public showBatchDeleteConfirmationDialog: boolean = false;
  public riskIdToDelete: String;
  public riskNameToDelete: String;
  public createRiskBtn: any = ['Single Risk', 'Bulk Upload'];
  public userId: string;
  public risk: Risk;
  public loading: boolean = true;
  public minGridHeight = "250px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public autoId = 0;
  public showBtn: boolean = false;
  public showCreateBtn: boolean = true;
  public today = new Date();
  public datewithTime = this.datePipe.transform(this.today, 'dd-MM-yyyy H:mm');
  public profileName: any;

  public hasWriteAccess: boolean = false;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public exportDisable = true;

  constructor(private riskLibraryService: RiskLibraryService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router,private datePipe: DatePipe) {
    this.getAllRisk();
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }

  ngOnInit(): void {
    this.setSelectableSettings();
    this.gridView = this.gridData;
    this.hasWritePermission();
    this.profileName = sessionStorage.getItem("username");
  }

  public getAllRisk() {
    this.riskLibraryService.getAllRisks().subscribe(
      res => {
         this.selectedRows = [];
        this.rowSelection = [];
        this.gridData = res.result.filter(res => res.deleteFlag != 'D');
        this.dataBinding.skip = 0;
        this.showBtn = false;
        this.showCreateBtn = true;
        this.exportDisable = this.gridData.length > 0 ? false : true;
      },
      err => {
        this.loading = false;
      },
      () => {
        this.loading = false;
        this.minGridHeight = "120px";
      }
    );
  }

  /**method has create user and create bulk users items**/
  public onCreateRiskItemClick(item) {
    if (item == 'Single Risk') {
      this.router.navigate(["/side-navbar", "create-risk-library-standalone"]);
    } else if (item == 'Bulk Upload') {
      this.router.navigate(["/side-navbar", "create-risk-library-standalone-bulk"]);
    }
  }

  public setSelectableSettings(): void {
    this.selectableSettings = {
      checkboxOnly: true,
      mode: 'multiple',
      enabled: true
    };
  }

  public onSelectedKeysChange(e) {
    if (this.rowSelection.length > 0) {
      this.showCreateBtn = false;
      this.showBtn = true;
    } else {
      this.showBtn = false;
      this.showCreateBtn = true;
      this.selectedRows = [];
      this.rowSelection = [];
      this.gridData = this.selectedRows;
      // this.getAllRisk();
      this.getAllRisk();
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

  public editHandler(event) {
    this.riskLibraryService.risk = event.dataItem;
    this.router.navigate(["/side-navbar", "edit-risk-library-standalone"], {
      queryParams: {
        editable: true,
        viewPage: false
      }
    })
  }

  public viewHandler(risk) {
    this.riskLibraryService.risk = risk;
    this.router.navigate(["/side-navbar", "view-risk-library-standalone"], {
      queryParams: {
        editable: false,
        viewPage: true
      }
    })
  }

  public removeHandler(event) {
    this.risk = event.dataItem;
    this.riskIdToDelete = event.dataItem.riskId;
    this.riskNameToDelete = event.dataItem.riskName;
    this.showDeleteConfirmationDialog = true;
  }
  public closeDeleteConfirmationDialog() {
    this.showDeleteConfirmationDialog = false;
  }

  public closeBatchDeleteConfirmationDialog() {
    this.showBatchDeleteConfirmationDialog = false;
  }

  public deleteConfirmationDialogAction(action) {
    if (action == "yes") {
      this.removeRisk(this.riskIdToDelete);
    }
    this.closeDeleteConfirmationDialog();
  }

  public deleteBatchConfirmationDialogAction(action) {
    if (action == "yes") {
      this.batchDelete();
    }
    this.closeBatchDeleteConfirmationDialog();
  }

  public DeleteRisk() {
    this.showBatchDeleteConfirmationDialog = true;
  }

  public batchDelete() {
    let data = this.rowSelection.map((id) => {
      let conf: DeleteRisk = new DeleteRisk();
      conf.riskId = id.riskId;
      return conf;
    });
    this.removeBatchRisk(data)
  }

  /**method softdeletes Risk from both backend and front end**/
  public removeRisk(id) {
    let deleteRisk = new DeleteRisk();
    deleteRisk.riskId = id;
    this.riskLibraryService.deleteRisk(deleteRisk).subscribe(
      (res) => {
        this.ewsNotificationService.showNotification("Risk is deleted");
      },
      (error) => {
        this.ewsNotificationService.showErrorNotification("Error while removing Risk");
      },
      () => {
        this.getAllRisk()
        this.riskIdToDelete = undefined;
      });
  }

  public removeBatchRisk(id) {
    this.riskLibraryService.deleteBatchRisk(id).subscribe(
      (res: any) => {
        this.ewsNotificationService.showNotification(res.result);
      },
      (error) => {
        this.ewsNotificationService.showErrorNotification("Error while removing Risk");
      },
      () => {
        this.showBtn = false;
        this.showCreateBtn = true;
        this.getAllRisk()
        this.riskIdToDelete = undefined;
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

  public hasWritePermission() {
    let roles = ["ROLE_RLIB_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public sort: SortDescriptor[] = [{
    field: 'riskId',
    dir: 'desc'
  }];

  public selectedRows: any = [];
  public onExportItemClick(item) {
    this.selectedRows = [];
    if (this.rowSelection.length > 0) {
      this.rowSelection.forEach(id => {
        let risk = this.gridData.find(p => p.riskId === id.riskId);
        if (risk) {
          this.selectedRows.push(risk);
        }
      });
      if (item.text == 'PDF') {
        this.gridData = this.selectedRows;
        this.gridComponent.saveAsPDF();
        this.getAllRisk();
      } else if (item.text == 'Excel') {
        this.gridData = this.selectedRows;
        this.gridComponent.saveAsExcel();
        this.getAllRisk();
      }
    } else {
      if (item.text == 'PDF') {
        this.gridComponent.saveAsPDF();
      } else if (item.text == 'Excel') {
        this.gridComponent.saveAsExcel();
      }
    }
  }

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

  get headerImageUrl(): string {
    return 'assets/images/lulu.png' + '?timestamp=' + Date.now();
  }


  public onExcelExport(args: any): void {
    args.preventDefault();
    const workbook = args.workbook;
    const rows = workbook.sheets[0].rows;
    const newDate= Date.now()
    const datewithTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss', '+04:00');
    const profileAndDate = `Report Fetched By: ${this.profileName}\nReport Created On: ${datewithTime}`;
    rows.unshift({
      cells: [
        // Spanned header cell
        {
          value: 'Abu Dhabi Media Office',
          colSpan: 2,
          color: 'black',
          textAlign: 'left',
          fontSize: 18,
          bold: true,
        },
        {
          value: 'Risk List',
          colSpan: 3,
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
      saveAs(dataUrl, `Risk list.xlsx`);
    });
  }

  public updateLang(langKey){
    return this.ewsNotificationService.getLangVal(langKey);
  }

}