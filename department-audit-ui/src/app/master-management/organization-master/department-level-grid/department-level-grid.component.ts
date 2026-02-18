import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor, process } from '@progress/kendo-data-query';
import { MasterManagementService } from '../../service/master-management.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { GridComponent } from '@progress/kendo-angular-grid';
import { ExcelExportOptions, ExportExcelService } from 'src/app/export-excel/export-excel.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-department-level-grid',
  templateUrl: './department-level-grid.component.html',
  styleUrls: ['./department-level-grid.component.scss'],
  providers: [DatePipe]

})
export class DepartmentLevelGridComponent implements OnInit {
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  @ViewChild(GridComponent) public gridComponent: GridComponent;

  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public levelGridData: any;
  public loading: boolean = false;
  public minGridHeight = "125px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public exportDisable = true;
  public confirmDialog = false;
  public deleteLevelForm: FormGroup;
  public profileName: any = sessionStorage.getItem("username");
  public dateTime: any;


  constructor(private router: Router,
    private fb: FormBuilder,
    private datePipe: DatePipe,
    private excelExportService: ExportExcelService,
    private ewsNotificationService: EwsNotificationService,
    private masterManagementService: MasterManagementService) { }
  ngOnInit() {
    this.getScreenSize();
    this.getAllDepartmentLevel();
    this.loadDeleteForm();
    this.hasWritePermission();
    const newDate = Date.now()
    this.dateTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss');
  }
  public loadDeleteForm(): void {
    this.deleteLevelForm = this.fb.group({
      remarks: ['', Validators.required],
    })
  }

  public hasWriteAccess: boolean = false;
  public hasWritePermission() {
    let roles = ["ADMO_ROLE_ORG_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public getAllDepartmentLevel(): void {
    this.loading = true;
    this.masterManagementService.getAllDepartmentLevel().subscribe({
      next: (response) => {
        this.levelGridData = response.result;
        this.levelGridData.forEach((element: any, index: any) => {
          this.levelGridData[index].isActiveSwitch = element.activeFlag == 'Y' ? true : false;
        });
        console.log(this.levelGridData)
        this.levelGridData.sort((a: any, b: any) => (a.activeFlag === 'Y' && b.activeFlag !== 'Y' ? -1 : 1));
        this.loading = false;
        this.exportDisable = this.levelGridData.length === 0;

      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.loading = false;
        this.levelGridData = [];
        this.exportDisable = true;
      },
    });
  }



  public onFilterChange(event) {
    this.filters = event;
  }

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
  public sort: SortDescriptor[] = [{
    field: 'riskId',
    dir: 'desc'
  }];


  public levelCreate(): void {
    this.router.navigate(["/side-navbar", "department-level-create"]);
  }

  @HostListener('window:resize', ['$event'])
  public getScreenSize() {
    let width = window.innerWidth;
    this.maxGridWidth = width - 100 + "px";
  }


  public viewHandler(data: any): void {
    this.confirmDialog = true;
    let levelFindJson = {
      levelDetails: data,
      level: 'department-level-grid'
    }
    this.masterManagementService.levelHitoryDetails.next(levelFindJson);
  }

  public closeConfirmDialog() {
    this.confirmDialog = false;
  }
  public confirmationDetails: any;
  public showDeleteConfirmationDialog = false;

  public getOnLabel(activeFlag): string {
    return activeFlag ? 'remainder.notification.switch.on' : 'remainder.notification.switch.off'; // example condition
  }

  public getOffLabel(activeFlag): string {
    return !activeFlag ? 'remainder.notification.switch.off' : 'remainder.notification.switch.on'; // example condition
  }

  public activeDeactiveMessage: any;
  public dialogBoxTitle: string;
  public accountActiveChnageHandler(data: any): void {
    this.confirmationDetails = data;
    this.showDeleteConfirmationDialog = true;
    this.activeDeactiveMessage = data.isActiveSwitch ? 'admo.master.management.reactive.message' : 'admo.master.management.deactive.message'
    this.dialogBoxTitle = data.isActiveSwitch ? 'admo.master.management.reactive' : 'admo.master.management.deactive'
  }

  cancelDelete() {
    this.showDeleteConfirmationDialog = false;
    this.getAllDepartmentLevel();
    this.deleteLevelForm.reset();
  }

  public checkTrim(): void {
    this.getTrimmedLevelValue();
  }
  private getTrimmedLevelValue(): string {
    let levelValue = this.deleteLevelForm.get('remarks')?.value;
    if (typeof levelValue === 'string') {
      levelValue = levelValue.trim();
      this.deleteLevelForm.get('remarks')?.setValue(levelValue, { emitEvent: false });
    }
    return levelValue;
  }

  public isDeleteDisable = false;
  deleteLevel() {
    const mergedObject = {
      ...this.confirmationDetails,
      reason: this.deleteLevelForm.value.remarks
    };
    if (this.deleteLevelForm.valid) {
      this.loading = true;
      this.isDeleteDisable = true;
      const handleSuccess = (response: any, action: string) => {
        if (response.status === "Success") {
          this.getAllDepartmentLevel();
          this.showSuccessNotification(action);
          this.resetForm();
        }
      };
      const handleError = (err: any) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.resetState();
      };
      if (this.confirmationDetails.activeFlag === 'Y') {
        this.masterManagementService.departmentLevelInactive(mergedObject).subscribe({
          next: (response) => handleSuccess(response, 'deactived'),
          error: handleError
        });
      } else {
        this.masterManagementService.departmentLevelActive(mergedObject).subscribe({
          next: (response) => handleSuccess(response, 'reactived'),
          error: handleError
        });
      }
    } else {
      this.deleteLevelForm.markAllAsTouched();
    }
  }

  private resetState() {
    this.isDeleteDisable = false;
    this.loading = false;
  }

  private resetForm() {
    this.resetState();
    this.deleteLevelForm.reset();
    this.showDeleteConfirmationDialog = false;
  }

  private showSuccessNotification(action: string) {
    const messageKey = `admo.master.management.${action}.success`;
    this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal(messageKey));
  }

  public onExportItemClick(item) {
    if (item.text == 'PDF') {
      this.gridComponent.saveAsPDF();
    } else if (item.text == 'Excel') {
      this.exportExcel();
    }
  }


  public updateLang(langKey) {
    return this.ewsNotificationService.getLangVal(langKey);
  }

  public async exportExcel(dataToExport?: any[]): Promise<void> {
    const exportData = dataToExport ?? this.processData();
    const options: ExcelExportOptions = {
      data: exportData,
      fileName: 'Department_Level.xlsx',
      worksheetName: 'Department Level',
      title: 'Department Level List',
      profileName: this.profileName,
      dateTime: this.dateTime,
      columns: [
        { key: 'dluniqueId', width: 15 },
        { key: 'level', width: 25 },
        { key: 'createdBy,', width: 25 },
        { key: 'modifiedDate', width: 25 },
        { key: 'reason', width: 25 }
      ],
      headers: ['Unique ID', 'Level', 'Created By', 'Created Date', 'Reason'],
      dataMapper: (item) => [item.dluniqueId, item.level, item.createdBy,
      this.excelExportService.formatModifiedDate(item.modifiedDate),
      item.reason],

    };
    await this.excelExportService.exportExcel(options);
  }

  private processData(): any[] {
    return process(this.levelGridData, {
      filter: this.filters,
      sort: this.sortDescriptor
    }).data;
  }

  public get headerImageUrl(): string {
    return this.excelExportService.headerImageUrl();
  }
}