import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { RishClassification, } from '../models/master';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { MasterManagementService } from '../service/master-management.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { DatePipe } from '@angular/common';
import { ExcelExportOptions, ExportExcelService } from 'src/app/export-excel/export-excel.service';

@Component({
  selector: 'grc-risk-classification',
  templateUrl: './risk-classification.component.html',
  styleUrls: ['./risk-classification.component.scss'],
  providers: [DatePipe]
})
export class RiskClassificationComponent {

@ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  selectableSettings: SelectableSettings;
  public rowSelection: any[] = [];
  public gridData: RishClassification[];
  public gridView: any[];

  public createRiskBtn: any = ['Single Risk', 'Bulk Upload'];
  public userId: string;
  public riskClassification: RishClassification;
  public loading: boolean = true;
  public minGridHeight = "250px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public hasWriteAccess: boolean = false;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public exportDisable = true;
  public dialogBoxTitle: string = "master.common.take.deactivate";
  public btnDisable: boolean = false;
  public deleteForm: UntypedFormGroup;
  public showDeleteConfirmationDialog: boolean = false;
  public activeDeactiveMessage;
  public showBtn: boolean = false;
  public showCreateBtn: boolean = true;
  public profileName: any;
  public dateTime;

  constructor(private masterService: MasterManagementService,
    private ewsNotificationService: EwsNotificationService,
    private excelExportService: ExportExcelService,
    private router: Router, private datePipe: DatePipe, private fb: UntypedFormBuilder) {
    this.getAllRisk();
    this.getScreenSize();
    this.profileName = sessionStorage.getItem("username");
    const newDate = Date.now()
    this.dateTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss');
  }

  public getAllRisk() {
    this.gridData = [];
    this.masterService.getAllRiskClassification().subscribe(
      res => {
        this.selectedRows = [];
        this.rowSelection = [];
        this.gridData = res.result;
        this.dataBinding.skip = 0;
        let sortOrder = ['Y', 'N'];
        this.gridData.forEach((element: any, index) => {
          this.gridData[index].isRemaks = element.activeFlag === 'Y' ? true : false
        })
        this.gridData.sort((a, b) => {
          return sortOrder.indexOf(a.activeFlag) - sortOrder.indexOf(b.activeFlag);
        });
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

  public viewHandler(risk) {
    this.masterService.RiskClassification = risk;
    this.router.navigate(["/side-navbar", "risk-classification-view"], {
      queryParams: {
        editable: false,
        viewPage: true
      }
    })
  }



  /**method has create user and create bulk users items**/
  public onCreateRiskItemClick() {
    this.router.navigate(["/side-navbar", "risk-classification-create"]);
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

  /**called whenever filter is applied on grid 
   * and returns all filter descriptors**/
  public onFilterChange(event) {
    this.filters = event;
  }
  public sort: SortDescriptor[] = [{
    field: 'id',
    dir: 'desc'
  }];
  /**called whenever sorting is applied on grid 
   * and returns all SortDescriptor array**/
  public onSortChange(event) {
    this.sortDescriptor = event;
  }
  /**changes the grid width based on screen size**/
  @HostListener('window:resize', ['$event'])
  public getScreenSize(_event?) {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }
  public updateLang(langKey) {
    return this.ewsNotificationService.getLangVal(langKey);
  }

  public selectedRows: any = [];
  public onExportItemClick(item) {
    this.selectedRows = [];
    if (this.rowSelection.length > 0) {
      this.rowSelection.forEach(id => {
        let risk = this.gridData.find(p => p.id === id.id);
        if (risk) {
          this.selectedRows.push(risk);
        }
      });
      if (item.text == 'PDF') {
        this.gridData = this.selectedRows;
        this.gridComponent.saveAsPDF();
        // this.getAllRisk()
        window.setTimeout(() => this.getAllRisk(), 1000);
      } else if (item.text == 'Excel') {
        this.gridData = this.selectedRows;
        this.gridComponent.saveAsExcel();
        this.getAllRisk()
      }
    }
    else {
      if (item.text == 'PDF') {
        this.gridComponent.saveAsPDF();
      } else if (item.text == 'Excel') {
        this.exportExcel();
      }
    }
  }


  public removeHandler(event: any): void {
    this.riskClassification = event;
    if (this.riskClassification.status == "ACTIVE") {
      this.dialogBoxTitle = "master.common.take.deactivate";
      this.activeDeactiveMessage = "admo.master.management.deactive.message.riskClassification"

    } else {
      this.dialogBoxTitle = "master.common.take.activate";
      this.activeDeactiveMessage = "admo.master.management.reactive.message.riskClassification"
    }
    this.showDeleteConfirmationDialog = true;
    this.createDeleteForm();
  }
  public closeDeleteConfirmationDialog(): void {
    this.showDeleteConfirmationDialog = false;
    this.getAllRisk();
    this.btnDisable = false;
  }

  public createDeleteForm(): void {
    this.deleteForm = this.fb.group({
      remarks: new UntypedFormControl(null, Validators.required),
    });
  }
  public cancelDelete(): void {
    this.closeDeleteConfirmationDialog();
  }

  public financialYearDelete(): void {
    const finalJson = {
      riskClassificationId: this.riskClassification.riskClassificationId,
      modifiedBy: this.riskClassification.modifiedBy,
      description: this.deleteForm.get('remarks').value
    };


    if (this.deleteForm.valid) {
      if (this.riskClassification.status == "ACTIVE") {
        this.btnDisable = true;
        this.masterService.inactivatRiskClassification(finalJson).subscribe(
          (res) => {
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.master.management.deactived.success'));
            this.btnDisable = false;
          },
          (error) => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.master.management.deactived.error'));
          },
          () => {
            this.closeDeleteConfirmationDialog()
          });
      } else {
        this.btnDisable = true;
        this.masterService.activateRiskClassification(finalJson).subscribe(
          (res) => {
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.master.management.reactived.success'));
            this.btnDisable = false;
          },
          (error) => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.master.management.reactived.error'));
          },
          () => {
            this.closeDeleteConfirmationDialog()
          });
      }
    }
    else {
      this.deleteForm.markAllAsTouched();
    }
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
      this.getAllRisk();
    }
  }


  public setSelectableSettings(): void {
    this.selectableSettings = {
      checkboxOnly: true,
      mode: 'multiple',
      enabled: true
    };
  }

  public rowSelectionKey(context: RowArgs): string {
    return context.dataItem;
  }

   public async exportExcel(dataToExport?: any[]): Promise<void> {
    const exportData = dataToExport ?? this.processData();
    const options: ExcelExportOptions = {
      data: exportData,
      fileName: 'Risk_Classification.xlsx',
      worksheetName: 'Risk Classification',
      title: 'Risk Classification List',
      profileName: this.profileName,
      dateTime: this.dateTime,
      columns: [
        { key: 'riskClassificationId', width: 15 },
        { key: 'riskClassificationName', width: 25 },
        { key: 'riskClassificationDescription,', width: 25 },
        
      ],
      headers: ['Risk Id', 'Risk Classification', 'Risk Classification Description'],
      dataMapper: (item) => [item.riskClassificationId, item.riskClassificationName, item.riskClassificationDescription,
    ],
    };
    await this.excelExportService.exportExcel(options);
  }

  private processData(): any[] {
    return process(this.gridData, {
      filter: this.filters,
      sort: this.sortDescriptor
    }).data;
  }

  public get headerImageUrl(): string {
    return this.excelExportService.headerImageUrl();
  }
}

