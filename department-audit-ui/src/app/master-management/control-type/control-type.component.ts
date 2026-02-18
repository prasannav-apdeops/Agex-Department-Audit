import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ControlType } from '../models/master';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { MasterManagementService } from '../service/master-management.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { DatePipe } from '@angular/common';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { ExportExcelService, ExcelExportOptions } from '../../../app/export-excel/export-excel.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-control-type',
  templateUrl: './control-type.component.html',
  styleUrls: ['./control-type.component.scss'],
  providers: [DatePipe]
})
export class ControlTypeComponent {
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  selectableSettings: SelectableSettings;
  public rowSelection: any[] = [];
  public gridData: ControlType[];
  public gridView: any[];

  public userId: string;
  public controlType: ControlType;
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
    this.getAllControl();
    this.getScreenSize();
    this.hasWritePermission();
    this.profileName = sessionStorage.getItem("username");
    const newDate = Date.now()
    this.dateTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss');
  }

    public hasWritePermission() {
      let roles = ["ADMO_ROLE_CT_W_ERM"];
      this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
    }

  public getAllControl() {
    this.gridData = [];
    this.masterService.getAllcontrolType().subscribe(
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

  public viewHandler(control) {
    this.masterService.ControlType = control;
    this.router.navigate(["/side-navbar", "control-type-view"], {
      queryParams: {
        editable: false,
        viewPage: true
      }
    })
  }



  /**method has create user and create bulk users items**/
  public onCreateControlItemClick() {
    this.router.navigate(["/side-navbar", "control-type-create"]);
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
        this.getAllControl();
      } else if (item.text == 'Excel') {
        this.gridData = this.selectedRows;
        this.exportExcel(this.selectedRows); // Pass only selected row
        this.getAllControl();
      }
    } else {
      if (item.text == 'PDF') {
        this.gridComponent.saveAsPDF();
      } else if (item.text == 'Excel') {
        this.exportExcel(); // Export filtered data if nothing selected
      }
    }
  }


  public removeHandler(event: any): void {
    this.controlType = event;
    if (this.controlType.activeFlag == "Y") {
      this.dialogBoxTitle = "master.common.take.deactivate";
      this.activeDeactiveMessage = "admo.master.management.deactive.message.control"

    } else {
      this.dialogBoxTitle = "master.common.take.activate";
      this.activeDeactiveMessage = "admo.master.management.reactive.message.control"
    }
    this.showDeleteConfirmationDialog = true;
    this.createDeleteForm();
  }
  public closeDeleteConfirmationDialog(): void {
    this.showDeleteConfirmationDialog = false;
    this.getAllControl();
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
      controlTypeId: this.controlType.controlTypeId,
      modifiedBy: this.controlType.modifiedBy,
      description: this.deleteForm.get('remarks').value
    };


    if (this.deleteForm.valid) {
      if (this.controlType.activeFlag == "Y") {
        this.btnDisable = true;
        this.masterService.inactivatecontrolType(finalJson).subscribe(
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
        this.masterService.activatecontrolType(finalJson).subscribe(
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
      this.getAllControl();
    }
  }

 



  get headerImageUrl(): string {
    return 'assets/images/admo.png' + '?timestamp=' + Date.now();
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

    async exportExcel(dataToExport?: any[]): Promise<void> {
    const exportData = dataToExport ?? this.processData();
    const options: ExcelExportOptions = {
      data: exportData,
      fileName: 'Control_Type.xlsx',
      worksheetName: 'Control Type',
      title: 'Control Type List',
      profileName: this.profileName,
      dateTime: this.dateTime,
      columns: [
        { key: 'controlTypeId', width: 15 },
        { key: 'controlTypeName', width: 30 },
        { key: 'controlTypeDescription', width: 50 },
      ],
      headers: ['Control Id', 'Control Type', 'Control Type Description'],
      dataMapper: (item) => [item.controlTypeId, item.controlTypeName, item.controlTypeDescription],
     
    };
    await this.excelExportService.exportExcel(options);
  }

  private processData(): any[] {
    return process(this.gridData, {
      filter: this.filters,
      sort: this.sortDescriptor
    }).data;
  }

}
