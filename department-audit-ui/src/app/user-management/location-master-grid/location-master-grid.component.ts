import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { JwtTokenService } from '../../services/jwt-token.service';
import { ExcelExportData } from '@progress/kendo-angular-excel-export';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { LocationMaster } from '../models/Organization';
import { OrganizationService } from '../services/organization.service';

@Component({
  selector: 'grc-location-master-grid',
  templateUrl: './location-master-grid.component.html',
  styleUrls: ['./location-master-grid.component.scss']
})
export class LocationMasterGridComponent implements OnInit {

  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public gridData: LocationMaster[];
  public gridView: any[];
  public deleteForm: UntypedFormGroup;
  public showDeleteConfirmationDialog: boolean = false;
  public location: LocationMaster;
  public loading: boolean = true;
  public minGridHeight = "250px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public autoId = 0;
  public hasWriteAccess: boolean = false;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  constructor(private orgService: OrganizationService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router, private fb: UntypedFormBuilder) {
    this.getAllLocationDetails();
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }

  ngOnInit(): void {
    this.gridView = this.gridData;
    this.hasWritePermission();
  }

  public getAllLocationDetails() {
    this.orgService.getAllLocation().subscribe(res => {
        this.gridData = res.result.filter(res => res.deleteFlag != 'D');
        this.gridData.sort((a, b) => (a.activeFlag < b.activeFlag) ? 1 : -1)
        this.gridData.forEach((element,index)=>{
          this.gridData[index].status = element.activeFlag == 'Y' ? 'Active' : 'Inactive';
        })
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
    this.router.navigate(["/side-navbar", "location-creation"]);
  }



  public editHandler(event) {
    this.orgService.location = event.dataItem;
    this.router.navigate(["/side-navbar", "location-edit"], {
      queryParams: {
        editable: true,
        viewPage: false
      }
    })
  }

  public viewHandler(control) {
    this.orgService.location = control;
    this.router.navigate(["/side-navbar", "location-view"], {
      queryParams: {
        editable: false,
        viewPage: true
      }
    })
  }

  public removeHandler(event) {
    this.location = event.dataItem;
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
  public removeLocation() {
    const deptObj = {
      locationId: this.location.locationId,
      remarks: this.deleteForm.get('remarks').value
    };
    if (this.deleteForm.valid) {
      this.orgService.deleteLocation(deptObj).subscribe((res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.common.location.msg.deactivated'));
        },
        (error) => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.common.location.error.deactivated'));
        },
        () => {
          this.closeDeleteConfirmationDialog()
          this.getAllLocationDetails()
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
    let roles = ["ROLE_LOCATION_WRITE"];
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


