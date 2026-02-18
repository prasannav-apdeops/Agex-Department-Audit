import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { KriUniqueIdServiceService } from '../services/kri-unique-id-service.service';
import { KriuniqueId } from '../models/kriUniqueId';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { JwtTokenService } from '../../services/jwt-token.service';
import { ExcelExportData } from '@progress/kendo-angular-excel-export';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';

@Component({
  selector: 'grc-kri-unique-id-grid',
  templateUrl: './kri-unique-id-grid.component.html',
  styleUrls: ['./kri-unique-id-grid.component.scss']
})
export class KriUniqueIdGridComponent implements OnInit {
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public gridData: KriuniqueId[];
  public gridView: any[];
  public showDeleteConfirmationDialog: boolean = false;
  public userId: string;
  public KriuniqueId: KriuniqueId;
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

  constructor(private kriUniqueIdServiceService: KriUniqueIdServiceService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router) {
    this.getAllData();
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }

  ngOnInit(): void {
    this.gridView = this.gridData;
    this.hasWritePermission();
  }

  public getAllData() {
    this.kriUniqueIdServiceService.getAllKriuniqueId().subscribe(
      res => {
        this.gridData = res.result.filter(res => res.deleteFlag != 'D');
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

  public createKRIUniqueID() {
    this.router.navigate(["/side-navbar", "kri-create-unique-id"]);
  }



  public editHandler(event) {
    this.kriUniqueIdServiceService.KriuniqueId = event.dataItem;
    this.router.navigate(["/side-navbar", "edit-kri-create-unique-id"], {
      queryParams: {
        editable: true,
        viewPage: false
      }
    })
  }

  public viewHandler(control) {
    this.kriUniqueIdServiceService.KriuniqueId = control;
    this.router.navigate(["/side-navbar", "view-kri-create-unique-id"], {
      queryParams: {
        editable: false,
        viewPage: true
      }
    })
  }

  public removeHandler(event) {
    this.KriuniqueId = event.dataItem;
    this.showDeleteConfirmationDialog = true;
  }
  public closeDeleteConfirmationDialog() {
    this.showDeleteConfirmationDialog = false;
  }

  public deleteConfirmationDialogAction(action) {
    if (action == "yes") {
      this.removeControl();
    }
    this.closeDeleteConfirmationDialog();
  }

  /**method softdeletes Risk from both backend and front end**/
  public removeControl() {
    this.kriUniqueIdServiceService.DeleteKriuniqueId(this.KriuniqueId).subscribe(
      (res) => {
        this.ewsNotificationService.showNotification("Unique ID is deleted");
      },
      (error) => {
        this.ewsNotificationService.showErrorNotification("Error while removing Unique ID");
      },
      () => {
        this.getAllData()
      });
  }


  /**changes the grid width based on screen size**/
  @HostListener('window:resize', ['$event'])
  public getScreenSize(_event?) {
    let width = window.innerWidth;
    this.maxGridWidth = width - 140 + "px";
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
    let roles = ["ROLE_UID_R_ERM"];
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
