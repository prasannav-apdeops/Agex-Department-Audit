import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { User } from '../models/user';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { UserGroupService } from '../services/user-group.service';
import { JwtTokenService } from '../../services/jwt-token.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ExcelExportOptions, ExportExcelService } from 'src/app/export-excel/export-excel.service';

@Component({
  selector: 'ews-user-details',
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.scss'],
  providers: [DatePipe]

})
export class UserDetailsComponent implements OnInit {

  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;

  public gridData: User[];
  public gridView: any[];
  public showDeleteConfirmationDialog: boolean = false;
  public userIdToDelete: String;
  public userName: String;
  public createUserBtn: any = ['Single user'];
  public userId: string;
  public user: User;
  public loading: boolean = true;
  public minGridHeight = "125px";

  public skip = 0;
  public pageSize = 10;

  public hasWriteAccess: boolean = false;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public maxGridWidth: any;
  public today = new Date();
  public deleteLevelForm: FormGroup;
  public exportDisable = true;
  public profileName: any = sessionStorage.getItem("username");
  public dateTime: any;
  constructor(private userGroupService: UserGroupService,
    private ewsNotificationService: EwsNotificationService,
    private excelExportService: ExportExcelService,
    private datePipe: DatePipe, private fb: FormBuilder,
    private translate: TranslateService,
    private router: Router) {
    this.getAllUsers();

  }

  ngOnInit(): void {
    this.gridView = this.gridData;
    this.hasWritePermission();
    this.getScreenSize();
    this.loadDeleteForm();
    const newDate = Date.now()
    this.dateTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss');
  }

  public loadDeleteForm(): void {
    this.deleteLevelForm = this.fb.group({
      comment: ['', Validators.required],
    })
  }

  public getAllUsers() {
    this.loading = true;
    this.userGroupService.getAllUsers().subscribe(
      (res: any) => {
        if (res.status === "Success") {
          let users = res.result;
          this.gridData = users.map(user => {
            user.accountActive = user.accountActive === 'Y';
            user.createdDate = new Date(user.createdDate);
            user.modifiedDate = new Date(user.modifiedDate);
            user.status = user.accountActive ? 'Yes' : 'No';
            user.userName = `${user.userFirstName} ${user.userLastName}`;
            return user;
          });
          this.gridData.sort((a, b) => {
            const sortOrder = ['Yes', 'No'];
            return sortOrder.indexOf(a.status) - sortOrder.indexOf(b.status);
          });
          this.dataBinding.skip = 0;
          this.loading = false;
          this.exportDisable = this.gridData.length === 0;

        }
      },
      err => {
        this.loading = false;
        this.exportDisable = true;
      },
      () => {
        this.loading = false;
        this.minGridHeight = "120px";
      }
    );
  }

  /**method has create user and create bulk users items**/
  public onCreateUserItemClick() {
    this.router.navigate(["/side-navbar", "create-user"]);
  }

  public editHandler(event) {
    this.userGroupService.getEditedValues(event.dataItem.userId).subscribe((res: any) => {
      this.userGroupService.userManagement = res.result
      this.router.navigate(["/side-navbar", "edit-user"], {
        queryParams: {
          editable: true,
          viewPage: false
        }
      })
    })
  }

  public viewHandler(user) {
    this.userGroupService.userManagement = user;
    this.router.navigate(["/side-navbar", "view-user"], {
      queryParams: {
        editable: false,
        viewPage: true
      }
    })
  }

  public removeHandler(event) {
    this.user = event.dataItem;
    this.userName = event.dataItem.userName;
    this.showDeleteConfirmationDialog = true;
  }

  public closeDeleteConfirmationDialog() {
    this.showDeleteConfirmationDialog = false;
  }

  public deleteConfirmationDialogAction(action) {
    if (action == "yes") {
      this.removeUser();
    }
    this.closeDeleteConfirmationDialog();
  }

  /**method softdeletes user from both backend and front end**/
  public removeUser() {
    this.user.accountActive = this.user.accountActive ? 'Y' : 'N';
    this.user.accountDeleted = 'Y';
    this.userGroupService.updateUser(this.user).subscribe(
      (res) => {
        this.gridData = this.gridData.filter(user => { return user.userId != this.user.userId });
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('user.management.deleted'));

        this.getAllUsers();
      },
      (error) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('user.management.deleted.error'));
      },
      () => {
        this.userIdToDelete = undefined;
      });
  }

  /**colse activation confirmation dialog**/




  /**method activates or deactivates the user**/


  public onFilter(inputValue: string): void {
    this.gridData = process(this.gridData, {
      filter: {
        logic: "or",
        filters: [
          {
            field: 'userName',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'userId',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'status',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'createdDate',
            operator: 'contains',
            value: inputValue
          }
        ],
      }
    }).data;

    this.dataBinding.skip = 0;
  }

  public hasWritePermission() {
    let roles = ["ROLE_USER_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public sort: SortDescriptor[] = [{
    field: 'createdDate',
    dir: 'desc'
  }];

  public onExportItemClick(item) {
    if (item.text == 'PDF') {
      this.gridComponent.saveAsPDF();
    } else if (item.text == 'Excel') {
      this.exportExcel();
    }
  }

  /**adds all pages data in exported excel**/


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
  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }




  public confirmationDetails: any;
  public activeDeactiveMessage: any;
  public accountActiveChnageHandler(data: any): void {
    this.showDeleteConfirmationDialog = true;
    this.confirmationDetails = data;
    this.setActiveDeactiveMessage(data)
  }
  setActiveDeactiveMessage(data) {
    const actionType = data.accountActive ? 'activate' : 'deactivate';
    const actionMessage = data.accountActive
      ? 'admo.user.details.activate.action.can.done'
      : 'admo.user.details.deactivate.action.cant.undo';

    this.activeDeactiveMessage = this.getTranslatedMessage(
      `admo.user.details.${actionType}`,
      data.userId,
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
    this.getAllUsers();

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
      if (!this.confirmationDetails.accountActive) {
        this.userGroupService.userDetailDeactivate(this.confirmationDetails.userId, this.deleteLevelForm.value).subscribe({
          next: (response) => handleSuccess(response, 'deactived'),
          error: handleError
        });
      } else {
        this.userGroupService.userDetailActivate(this.confirmationDetails.userId, this.deleteLevelForm.value).subscribe({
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
    this.getAllUsers();
    this.deleteLevelForm.reset();
  }



  private showSuccessNotification(action: string) {
    const messageKey = `admo.master.management.${action}.success`;
    this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal(messageKey));
  }

  public async exportExcel(dataToExport?: any[]): Promise<void> {
  const exportData = dataToExport ?? this.processData();
  const options: ExcelExportOptions = {
    data: exportData,
    fileName: 'User Details.xlsx',
    worksheetName: 'User Details',
    title: 'User Details List',
    profileName: this.profileName,
    dateTime: this.dateTime,
    columns: [
      { key: 'userName', width: 15 },
      { key: 'userId', width: 15 },
      { key: 'groupId', width: 15 },
      { key: 'groupName', width: 25 },
      { key: 'createdBy', width: 25 },
      { key: 'createdDate', width: 25 },
      { key: 'modifiedBy', width: 25 },
      { key: 'modifiedDate', width: 25 },
      { key: 'accountActive', width: 15 },
    ],
    headers: ['Employee Name', 'Employee Id', 'Group Id', 'Group Name', 'Created By', 'Created Date', 'Modified By', 'Modified Date', 'Status'],
    dataMapper: (item) => [
      item.userName, 
      item.userId, 
      Array.isArray(item.cnfgUserGroup) ? item.cnfgUserGroup.map((g:any) => g.groupId).join(', ') : item.groupId || '',
      Array.isArray(item.cnfgUserGroup) ? item.cnfgUserGroup.map((g:any) => g.groupName).join(', ') : item.groupName || '',
      item.createdBy,
      this.excelExportService.formatModifiedDate(item.createdDate), 
      item.modifiedBy,
      this.excelExportService.formatModifiedDate(item.modifiedDate),
      typeof item.accountActive === 'boolean' ? (item.accountActive ? 'Active' : 'Inactive') : '',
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
