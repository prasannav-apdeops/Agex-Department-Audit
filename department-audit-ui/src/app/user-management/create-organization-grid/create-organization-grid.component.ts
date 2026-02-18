import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { Organization } from '../models/Organization';
import { OrganizationService } from '../services/organization.service';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { JwtTokenService } from '../../services/jwt-token.service';
import { ExcelExportData } from '@progress/kendo-angular-excel-export';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';

@Component({
  selector: 'grc-create-organization-grid',
  templateUrl: './create-organization-grid.component.html',
  styleUrls: ['./create-organization-grid.component.scss']
})
export class CreateOrganizationGridComponent implements OnInit {
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  selectableSettings: SelectableSettings;
  public deleteForm: UntypedFormGroup;
  public rowSelection: any[] = [];
  public gridData: Organization[];
  public gridView: any[];
  public showDeleteConfirmationDialog: boolean = false;
  public userId: string;
  public organization: Organization;
  public loading: boolean = true;
  public minGridHeight = "250px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public autoId = 0;
  public organizationIdforDelete: any;

  public hasWriteAccess: boolean = false;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;

  constructor(private orgService: OrganizationService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router, private fb: UntypedFormBuilder) {
    this.getAllOrganization();
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }

  ngOnInit(): void {
    this.gridView = this.gridData;
    this.hasWritePermission();
  }

  public getAllOrganization() {
    this.orgService.getAllOrganizations().subscribe(
      res => {
        this.gridData = res.result.filter(res => res.deleteFlag != 'D');
        this.gridData.sort((a, b) => (a.activeFlag < b.activeFlag) ? 1 : -1)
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

  public createOrganization() {
    this.router.navigate(["/side-navbar", "organization-creation"]);
  }


  public editHandler(event) {
    this.orgService.organization = event.dataItem;
    this.router.navigate(["/side-navbar", "organization-edit"], {
      queryParams: {
        editable: true,
        viewPage: false
      }
    })
  }

  public viewHandler(organization) {
    this.orgService.organization = organization;
    this.router.navigate(["/side-navbar", "organization-view"], {
      queryParams: {
        editable: false,
        viewPage: true
      }
    })
  }

  public removeHandler(event) {
    this.organization = event.dataItem;
    this.organizationIdforDelete = this.organization.organizationId;
    this.showDeleteConfirmationDialog = true;
    this.createDeleteForm();
  }
  public closeDeleteConfirmationDialog() {
    this.showDeleteConfirmationDialog = false;
  }

  // public deleteConfirmationDialogAction(action) {
  //   if (action == "yes") {
  //     this.removeOrganization();
  //   }
  //   this.closeDeleteConfirmationDialog();
  // }

  public createDeleteForm() {
    this.deleteForm = this.fb.group({
      remarks: new UntypedFormControl(null, Validators.required),
    });
  }
  public cancelDelete() {
    this.closeDeleteConfirmationDialog();
  }

  /**method softdeletes Organization from both backend and front end**/
  public DeleteOrg() {
    const orgObj = {
      organizationId: this.organizationIdforDelete,
      remarks: this.deleteForm.get('remarks').value
    };
    if (this.deleteForm.valid) {
      this.orgService.inactiveOrganization(orgObj).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.common.organization.deactiavted.msg'));
          this.organizationIdforDelete = "";
        },
        (error) => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.common.organization.deactiavted.error'));

        },
        () => {
          this.closeDeleteConfirmationDialog()
          this.getAllOrganization();
        });
    }
    else {
      this.deleteForm.markAllAsTouched();
    }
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
    let roles = ["ROLE_ORGANIZATION_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public sort: SortDescriptor[] = [{
    field: 'riskId',
    dir: 'desc'
  }];

  public onExportItemClick(item) {
    if (item.text == 'PDF') {
      this.gridComponent.saveAsPDF();
    } else if (item.text == 'Excel') {
      this.gridComponent.saveAsExcel();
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
  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }
}

