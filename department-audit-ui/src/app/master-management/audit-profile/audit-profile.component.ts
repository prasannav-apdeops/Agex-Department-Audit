import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AuditorProfile } from '../models/master';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { MasterManagementService } from '../service/master-management.service';
import { JwtTokenService } from '../../services/jwt-token.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { ExcelExportData, Workbook, WorkbookSheetRow, WorkbookSheetRowCell } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { DatePipe } from '@angular/common';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'grc-audit-profile',
  templateUrl: './audit-profile.component.html',
  styleUrls: ['./audit-profile.component.scss'],
  providers: [DatePipe]
})
export class AuditProfileComponent {
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  selectableSettings: SelectableSettings;
  public rowSelection: any[] = [];
  public gridData: AuditorProfile[];
  public gridView: any[];

  public userId: string;
  public auditorProfile: AuditorProfile;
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
  public auditProfileId;

  constructor(private masterService: MasterManagementService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router, private datePipe: DatePipe, private fb: UntypedFormBuilder) {
    this.getAllControl();
    this.getScreenSize();
    this.hasWritePermission();
    this.allData = this.allData.bind(this);
    this.profileName = sessionStorage.getItem("username");
    const newDate = Date.now()
    this.dateTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss');
  }

  

  public hasWritePermission() {
    let roles = ["ADMO_ROLE_AP_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public getAllControl() {
    this.gridData = [];
    this.masterService.getAllauditorProfile().subscribe(
      res => {
        this.selectedRows = [];
        this.rowSelection = [];
        this.gridData = res.result;
        console.log('this.gridData', this.gridData)
        this.dataBinding.skip = 0;
        let sortOrder = ['Y', 'N'];
        this.gridData.forEach((element: any, index) => {
          this.gridData[index].isRemaks = element.active === 'Y' ? true : false
        })
        this.gridData.sort((a, b) => {
          return sortOrder.indexOf(a.active) - sortOrder.indexOf(b.active);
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
    this.masterService.AuditorProfile = control;
    this.router.navigate(["/side-navbar", "audit-profile-view"], {
      queryParams: {
        editable: false,
        viewPage: true
      }
    })
  }

  public editHandler(event) {
    this.masterService.AuditorProfile = event.dataItem;
    this.router.navigate(["/side-navbar", "audit-profile-edit"], {
      queryParams: {
        editable: true,
        viewPage: false
      }
    })
  }



  /**method has create user and create bulk users items**/
  public onCreateControlItemClick() {
    this.router.navigate(["/side-navbar", "audit-profile-create"]);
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
        this.gridComponent.saveAsExcel();
        this.getAllControl();
      }
    } else {
      if (item.text == 'PDF') {
        this.gridComponent.saveAsPDF();
      } else if (item.text == 'Excel') {
        this.gridComponent.saveAsExcel();
      }
    }
  }


  public removeHandler(event: any): void {
    this.auditorProfile = event;
    this.auditProfileId = this.auditorProfile.id
    if (this.auditorProfile.active == "Y") {
      this.dialogBoxTitle = "master.common.take.deactivate";
      this.activeDeactiveMessage = "admo.audit.deactivate.Auditor"

    } else {
      this.dialogBoxTitle = "master.common.take.activate";
      this.activeDeactiveMessage = "admo.audit.activate.Auditor"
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
      comment: this.deleteForm.get('remarks').value
    };


    if (this.deleteForm.valid) {
      if (this.auditorProfile.active == "Y") {
        this.btnDisable = true;
        this.masterService.inactivateAuditProfile(finalJson, this.auditProfileId).subscribe(
          (res) => {
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.audit.deactivate.Auditor.success'));
            this.btnDisable = false;
          },
          (error) => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.audit.deactivate.Auditor.error'));
          },
          () => {
            this.closeDeleteConfirmationDialog()
          });
      } else {
        this.btnDisable = true;
        this.masterService.activateAuditProfile(finalJson, this.auditProfileId).subscribe(
          (res) => {
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.audit.activate.Auditor.success'));
            this.btnDisable = false;
          },
          (error) => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('Error while activate'));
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

  /**adds all pages data in exported excel**/
  public allData(): ExcelExportData {
    const result: ExcelExportData = {
      data: process(this.gridData, { filter: this.filters, sort: this.sortDescriptor }).data
    };
    return result;
  }

  public onExcelExport(args: any): void {
    args.preventDefault();
    const workbook = args.workbook;
    const rows = workbook.sheets[0].rows;
    const newDate = Date.now()
    const datewithTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss');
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
          value: 'Auditor Profile',
          colSpan: 2,
          color: 'black',
          textAlign: 'center',
          fontSize: 18,
          bold: true,
        }, {
          value: profileAndDate,
          colSpan: 4,
          color: 'black',
          textAlign: 'right',
          fontSize: 14,
          bold: true,
          wrap: true,
        },
      ],
      height: 50,
    });
    workbook.sheets[0].rows = [...workbook.sheets[0].rows,];
    new Workbook(workbook).toDataURL().then((dataUrl: string) => {
      saveAs(dataUrl, `Auditor Profile list.xlsx`);
    });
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
}
