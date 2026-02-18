import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { DatePipe } from '@angular/common';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { MasterService } from '../service/master.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { Router } from '@angular/router';
import { Organization } from '../model/organization';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'grc-organization-grid',
  templateUrl: './organization-grid.component.html',
  styleUrls: ['./organization-grid.component.scss'],
  providers: [DatePipe]


})
export class OrganizationGridComponent implements OnInit {
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public gridData: any[];
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public userId: string;
  public loading: boolean = true;
  public minGridHeight = "250px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public showCreateBtn: boolean = true;
  public today = new Date();
  public exportDisable = true;
  public profileName: any;
  public selectedYear: number;
  public hasWriteAccess: boolean = false;
  public years: number[] = [];
  public organization: Organization;
  public organizationIdforDelete: any;
  public showDeleteConfirmationDialog: boolean = false;
  public deleteForm: UntypedFormGroup;
  public dialogBoxTitle: string = "master.common.take.deactivate";
  public btnDisable: boolean = false;

  constructor(private datePipe: DatePipe, private masterService: MasterService,
    private ewsNotificationService: EwsNotificationService, private router: Router,
    private fb: UntypedFormBuilder
  ) { }

  ngOnInit(): void {
    // var current_year = new Date().getFullYear();
    // for (var i = current_year - 20; i <= current_year + 20; i++) {
    //   this.years.push(i);
    // }
    this.initilization();
  }

  public initilization(): void {
    this.hasWritePermission();
    this.profileName = sessionStorage.getItem("username");
    this.getAllOrganization();
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }


  public getAllOrganization(): void {
    this.loading = true;
    this.gridData = [];
    this.masterService.getAllOrganizations().subscribe(
      (res: any) => {
        let sortOrder = ['Y', 'N'];
        this.gridData = res.result.filter((resFilter: any) => resFilter.deleteFlag != 'D');
        this.gridData.forEach((element: any, index) => {
          this.gridData[index].isRemaks = element.activeFlag === 'Y' ? true : false
        })
        this.exportDisable = this.gridData.length > 0 ? false : true;
        this.loading = false;
        this.gridData.sort((a, b) => {
          return sortOrder.indexOf(a.activeFlag) - sortOrder.indexOf(b.activeFlag);
      });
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

  public allData(): ExcelExportData {
    const result: ExcelExportData = {
      data: process(this.gridData, { filter: this.filters, sort: this.sortDescriptor }).data
    };
    return result;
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

  public sort: SortDescriptor[] = [{
    field: 'riskId',
    dir: 'desc'
  }];
  public onFilterChange(event): void {
    this.filters = event;
  }
  public onSortChange(event): void {
    this.sortDescriptor = event;
  }
  get headerImageUrl(): string {
    return 'assets/images/lulu.png' + '?timestamp=' + Date.now();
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
          value: 'Organization List',
          colSpan: 4,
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
      saveAs(dataUrl, `Organization list.xlsx`);
    });
  }
  @HostListener('window:resize', ['$event'])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }

  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }

  public hasWritePermission(): void {
    let roles = ["ROLE_ORG_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public createOrganization(): void {
    this.router.navigate(["/side-navbar", "creation-organization"]);
  }


  public editHandler(event: any): void {
    this.masterService.organization = event.dataItem;
    this.router.navigate(["/side-navbar", "edit-organization"], {
      queryParams: {
        editable: true,
        viewPage: false
      }
    })
  }

  public viewHandler(organization: any): void {
    this.masterService.organization = organization;
    this.router.navigate(["/side-navbar", "view-organization"], {
      queryParams: {
        editable: false,
        viewPage: true
      }
    })
  }

  public removeHandler(event): void {
    this.organization = event;
    if (this.organization.activeFlag == "Y") {
      this.dialogBoxTitle = "master.common.take.deactivate";
    } else {
      this.dialogBoxTitle = "master.common.take.activate";
    }
    this.organizationIdforDelete = this.organization.organizationId;
    this.showDeleteConfirmationDialog = true;
    this.createDeleteForm();
  }
  public closeDeleteConfirmationDialog(): void {
    this.showDeleteConfirmationDialog = false;
    this.getAllOrganization();
  }

  public createDeleteForm(): void {
    this.deleteForm = this.fb.group({
      remarks: new UntypedFormControl(null, Validators.required),
    });
  }
  public cancelDelete(): void {
    this.closeDeleteConfirmationDialog();
  }

  /**method softdeletes Organization from both backend and front end**/
  public DeleteOrg(): void {
    const orgObj = {
      organizationId: this.organizationIdforDelete,
      remarks: this.deleteForm.get('remarks').value
    };
    if (this.deleteForm.valid) {
      if (this.organization.activeFlag == "Y") {
        this.btnDisable = true;
        this.masterService.inactiveOrganization(orgObj).subscribe(
          (res) => {
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.common.organization.deactiavted.msg'));
            this.btnDisable = false;
          },
          (error) => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.common.organization.deactiavted.error'));
          },
          () => {
            this.closeDeleteConfirmationDialog()
          });
      } else {
        this.btnDisable = true;
        this.masterService.activeOrganization(orgObj).subscribe(
          (res) => {
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.organization.actiavted.msg'));
            this.btnDisable = false;
          },
          (error) => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.organization.actiavted.error'));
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
}
