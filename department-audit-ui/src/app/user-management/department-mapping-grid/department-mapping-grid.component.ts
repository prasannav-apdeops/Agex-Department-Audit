import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent, RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { JwtTokenService } from '../../services/jwt-token.service';
import { ExcelExportData } from '@progress/kendo-angular-excel-export';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { DepartmentMapping } from '../models/Organization';
import { OrganizationService } from '../services/organization.service';

@Component({
  selector: 'grc-department-mapping-grid',
  templateUrl: './department-mapping-grid.component.html',
  styleUrls: ['./department-mapping-grid.component.scss']
})
export class DepartmentMappingGridComponent implements OnInit {
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public gridData: DepartmentMapping[];
  public gridView: any[];
  public allUsers: any;

  public showDeleteConfirmationDialog: boolean = false;
  public userId: string;
  public department: DepartmentMapping;
  public loading: boolean = true;
  public minGridHeight = "250px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public autoId = 0;
  public rowSelection: any[] = [];
  public hasWriteAccess: boolean = false;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public selectableSettings: SelectableSettings;
  public showAssessBtn: boolean = false;

  constructor(private orgService: OrganizationService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router) {
    this.getAllDepartmentMappingDetails();
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }

  ngOnInit(): void {
    this.gridView = this.gridData;
    this.setSelectableSettings();
    this.hasWritePermission();
  }

  /**selectable settings**/
  public setSelectableSettings(): void {
    this.selectableSettings = {
      checkboxOnly: true,
      mode: 'single',
      enabled: true
    };
  }

  public onSelectedKeysChange(e) {
    if (this.rowSelection.length > 0) {
      this.showAssessBtn = true;
    } else {
      this.showAssessBtn = false;
    }
  }

  public rowSelectionKey(context: RowArgs): string {
    return context.dataItem;
  }

  createDepartmentMapping() {
    this.orgService.organization = this.rowSelection[0];
    this.router.navigate(["/side-navbar", "department-mapping-creation"]);
  }


  public getAllDepartmentMappingDetails() {
    this.orgService.getAllOrganizations().subscribe(
      res => {
        this.gridData = res.result.filter(res => res.deleteFlag != 'D' && res.activeFlag != 'N');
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

  public editHandler(event) {
    this.orgService.organization = event.dataItem;
    this.router.navigate(["/side-navbar", "department-mapping-creation"]);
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
    let roles = ["ROLE_DEPARTMENT_MAPPING_WRITE"];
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
}


