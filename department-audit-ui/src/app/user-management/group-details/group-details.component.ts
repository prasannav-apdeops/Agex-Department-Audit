import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UserGroupService } from '../services/user-group.service';
import { UserGroup } from '../models/user-group';
import { Router } from '@angular/router';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { EwsNotificationService } from '../../services/ews-notification.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { DatePipe } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ExcelExportOptions, ExportExcelService } from 'src/app/export-excel/export-excel.service';

@Component({
  selector: 'ews-group-details',
  templateUrl: './group-details.component.html',
  styleUrls: ['./group-details.component.scss'],
  providers: [DatePipe]

})
export class GroupDetailsComponent implements OnInit {

  public opened = true;
  public gridView: any[];
  public maxGridWidth: any;
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;

  public close(status) {
    console.log(`Dialog result: ${status}`);
    this.opened = false;
  }

  public open() {
    this.opened = true;
  }

  public gridData: UserGroup[];
  public showDeleteConfirmationDialog: boolean = false;
  public groupIdToDelete: String;
  public groupNameToDelete: String;
  public loading: boolean = true;
  public minGridHeight = "250px";
  public mySelection: string[] = [];
  public hasWriteAccess: boolean = false;

  public skip = 0;
  public pageSize = 10;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;

  public userId: string;
  public today = new Date();
  public deleteLevelForm: FormGroup;
  public exportDisable = true;
  public profileName: any = sessionStorage.getItem("username");
  public dateTime: any;
  constructor(
    private excelExportService: ExportExcelService,
    private groupService: UserGroupService,
    private datePipe: DatePipe,
    private translate: TranslateService,
    private router: Router, private fb: FormBuilder,
    private ewsNotificationService: EwsNotificationService) {
  }

  ngOnInit(): void {
    this.getScreenSize();
    this.hasWritePermission();
    this.getAllgroups();
    this.loadDeleteForm();
    const newDate = Date.now()
    this.dateTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss');
  }

  public loadDeleteForm(): void {
    this.deleteLevelForm = this.fb.group({
      comment: ['', Validators.required],
    })
  }

  public getAllgroups() {
    this.groupService.getAllgroups().subscribe({
      next: (response) => {
        let groups = response.result;
        this.gridData = groups.map(group => {
          group.createdDate = new Date(group.createdDate);
          group.modifiedDate = new Date(group.modifiedDate);
          group.isActiveSwitch = group.groupActive === 'Y';
          return group;
        });
        this.gridData.sort((a, b) => {
          const sortOrder = [true, false];
          return sortOrder.indexOf(a.isActiveSwitch) - sortOrder.indexOf(b.isActiveSwitch);
        });
        this.dataBinding.skip = 0;
        this.loading = false;
        this.exportDisable = this.gridData.length === 0;

      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.message));
        this.loading = false;
        this.exportDisable = true;
      },
    });
  }

  public editHandler(event) {
    this.groupService.group = event.dataItem;
    this.router.navigate(["/side-navbar", "edit-group"], {
      queryParams: {
        editable: true,
        viewPage: false
      }
    })
  }

  public deleteConfirmationDialogAction(action) {
    if (action == "yes") {
      this.removeGroup();
    }
    this.closeDeleteConfirmationDialog();
  }

  public closeDeleteConfirmationDialog() {
    this.showDeleteConfirmationDialog = false;
  }

  public removeHandler(event) {
    this.groupIdToDelete = event.dataItem.groupId;
    this.groupNameToDelete = event.dataItem.groupName;
    this.showDeleteConfirmationDialog = true;
  }

  public viewHandler(dataItem) {
    this.groupService.group = dataItem;
    this.router.navigate(["/side-navbar", "view-group"], {
      queryParams: {
        editable: false,
        viewPage: true
      }
    })
  }

  public onFilter(inputValue: string): void {
    this.gridData = process(this.gridData, {
      filter: {
        logic: "or",
        filters: [
          {
            field: 'groupName',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'createdBy',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'createdDate',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'modifiedDate',
            operator: 'contains',
            value: inputValue
          }
        ],
      }
    }).data;

    this.dataBinding.skip = 0;
  }

  /**method to remove group from both backend and front end**/
  isDeleteBtn = false;
  public removeGroup() {
    this.isDeleteBtn = true;
    this.groupService.removeGroup(this.groupIdToDelete).subscribe(
      (res) => {
        if (res.result == "Success") {
          this.gridData = this.gridData.filter(group => { return group.groupId != this.groupIdToDelete });
          this.isDeleteBtn = false;
          this.ewsNotificationService.showNotification("Group is deleted");
        }
      },
      (error) => {
        if (error.status == 500 && error.error.status == "ERROR")
          this.isDeleteBtn = false;
        this.ewsNotificationService.showNotification("Group is attached to user. Can't be deleted.");
      },
      () => {
        this.groupIdToDelete = undefined;
        this.isDeleteBtn = false;
      });
  }

  public hasWritePermission(): void {
    let roles = ["ROLE_GROUP_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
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

  public onExportItemClick(item) {
    if (item.text == 'PDF') {
      this.gridComponent.saveAsPDF();
    } else if (item.text == 'Excel') {
      this.exportExcel();
    }
  }

  public showTooltip(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir.toggle(element);
    } else {
      this.tooltipDir.hide();
    }
  }
  @HostListener('window:resize', ['$event'])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }
  public sort: SortDescriptor[] = [{
    field: 'groupId',
    dir: 'desc'
  }];


  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }

  public getOnLabel(activeFlag): string {
    return activeFlag ? 'remainder.notification.switch.on' : 'remainder.notification.switch.off'; // example condition
  }

  public getOffLabel(activeFlag): string {
    return !activeFlag ? 'remainder.notification.switch.off' : 'remainder.notification.switch.on'; // example condition
  }

  public confirmationDetails: any;
  public activeDeactiveMessage: any;
  public accountActiveChnageHandler(data: any): void {
    this.showDeleteConfirmationDialog = true;
    this.confirmationDetails = data;
    this.setActiveDeactiveMessage(data)
  }
  setActiveDeactiveMessage(data) {
    const actionType = data.isActiveSwitch ? 'activate' : 'deactivate';
    const actionMessage = data.isActiveSwitch
      ? 'admo.group.details.activate.action.can.done'
      : 'admo.group.details.deactivate.action.cant.undo';

    this.activeDeactiveMessage = this.getTranslatedMessage(
      `admo.group.details.${actionType}`,
      data.groupId,
      actionMessage
    );
  }


  getTranslatedMessage(translateKey1: string, groupId: string, translateKey2: string): string {
    let message = '';
    this.translate.get([translateKey1, translateKey2]).subscribe(translations => {
      message = `${translations[translateKey1]}${groupId}${translations[translateKey2]}`;
    });
    return message;
  }

  cancelDelete() {
    this.showDeleteConfirmationDialog = false;
    this.loading = true;
    this.getAllgroups();

  }


  public isDeleteDisable = false;
  public checkTrim(): void {
    this.getTrimmedLevelValue();
  }
  private getTrimmedLevelValue(): string {
    let levelValue = this.deleteLevelForm.get('comment')?.value;
    if (typeof levelValue === 'string') {
      levelValue = levelValue.trim();
      this.deleteLevelForm.get('comment')?.setValue(levelValue, { emitEvent: false });
    }
    return levelValue;
  }

  deleteLevel() {
    if (this.deleteLevelForm.valid) {
      this.loading = true;
      this.isDeleteDisable = true;
      const handleSuccess = (response: any, action: string) => {
        if (response.status === "Success") {
          this.showSuccessNotification(action);
          this.resetState();
        }
      };
      const handleError = (err: any) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.resetState();
      };
      if (this.confirmationDetails.groupActive === 'Y') {
        this.groupService.groupDetailDeactivate(this.confirmationDetails.groupId, this.deleteLevelForm.value).subscribe({
          next: (response) => handleSuccess(response, 'deactived'),
          error: handleError
        });
      } else {
        this.groupService.groupDetailsActivate(this.confirmationDetails.groupId, this.deleteLevelForm.value).subscribe({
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
    this.showDeleteConfirmationDialog = false;
    this.getAllgroups();
  }



  private showSuccessNotification(action: string) {
    const messageKey = `admo.master.management.${action}.success`;
    this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal(messageKey));
  }

  public async exportExcel(dataToExport?: any[]): Promise<void> {
    const exportData = dataToExport ?? this.processData();
    const options: ExcelExportOptions = {
      data: exportData,
      fileName: 'Group Details.xlsx',
      worksheetName: 'Group Details',
      title: 'Group Details List',
      profileName: this.profileName,
      dateTime: this.dateTime,
      columns: [
        { key: 'groupId', width: 15 },
        { key: 'groupName', width: 25 },
        { key: 'createdBy,', width: 25 },
        { key: 'createdDate,', width: 25 },
        { key: 'modifiedBy,', width: 25 },
        { key: 'modifiedDate,', width: 25 },
      ],
      headers: ['Group Id', 'Group Name', 'Created By', 'Created Date', 'Modified By', 'Modified Date'],
      dataMapper: (item) => [item.groupId, item.groupName, item.createdBy,
          this.excelExportService.formatModifiedDate(item.createdDate), item.modifiedBy,
          this.excelExportService.formatModifiedDate(item.modifiedDate),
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
