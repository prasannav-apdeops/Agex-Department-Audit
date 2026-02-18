import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { JwtTokenService } from '../../services/jwt-token.service';
import { ExcelExportData } from '@progress/kendo-angular-excel-export';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { Department } from '../models/Organization';
import { OrganizationService } from '../services/organization.service';


@Component({
  selector: 'grc-department-master-grid',
  templateUrl: './department-master-grid.component.html',
  styleUrls: ['./department-master-grid.component.scss']
})
export class DepartmentMasterGridComponent implements OnInit {
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public gridData: Department[];
  public gridView: any[];
  public allUsers: any;
  public deleteForm: UntypedFormGroup;
  public showDeleteConfirmationDialog: boolean = false;
  public userId: string;
  public department: Department;
  public loading: boolean = true;
  public minGridHeight = "250px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public autoId = 0;
  public departmentIdforDelete: any;

  public hasWriteAccess: boolean = false;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;

  constructor(private orgService: OrganizationService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router, private fb: UntypedFormBuilder) {
    this.getAllDepartmentDetails();
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }

  ngOnInit(): void {
    this.gridView = this.gridData;
    this.hasWritePermission();
  }

  public getAllDepartmentDetails() {
    this.orgService.getAllDepartment().subscribe(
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

  public createDepartment() {
    this.router.navigate(["/side-navbar", "department-creation"]);
  }



  public editHandler(event) {
    this.orgService.department = event.dataItem;
    this.router.navigate(["/side-navbar", "department-edit"], {
      queryParams: {
        editable: true,
        viewPage: false
      }
    })
  }

  public viewHandler(control) {
    this.orgService.department = control;
    this.router.navigate(["/side-navbar", "department-view"], {
      queryParams: {
        editable: false,
        viewPage: true
      }
    })
  }

  public removeHandler(event) {
    this.department = event.dataItem;
    this.departmentIdforDelete = this.department.departmentId;
    this.showDeleteConfirmationDialog = true;
    this.createDeleteForm();
  }
  public closeDeleteConfirmationDialog() {
    this.showDeleteConfirmationDialog = false;
  }

  // public deleteConfirmationDialogAction(action) {
  //   if (action == "yes") {
  //     this.removeDepartment();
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

  /**method softdeletes Department from both backend and front end**/
  public removeDepartment() {
    const deptObj = {
      departmentId: this.departmentIdforDelete,
      remarks: this.deleteForm.get('remarks').value
    };
    if (this.deleteForm.valid) {
      this.orgService.inactiveDepartment(deptObj).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.common.department.success'));
          this.departmentIdforDelete = "";
        },
        (error) => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.common.department.error'));
        },
        () => {
          this.closeDeleteConfirmationDialog()
          this.getAllDepartmentDetails()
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
            field: 'controlId',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'controlName',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'controlDesc',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'controlType',
            operator: 'contains',
            value: inputValue
          }
        ],
      }
    }).data;

    this.dataBinding.skip = 0;
  }

  public hasWritePermission() {
    let roles = ["ROLE_DEPARTMENT_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public sort: SortDescriptor[] = [{
    field: 'controlId',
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


