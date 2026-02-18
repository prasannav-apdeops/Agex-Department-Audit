import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { JwtTokenService } from '../../services/jwt-token.service';
import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { Department } from '../model/organization';
import { MasterService } from '../service/master.service'
import { DatePipe } from '@angular/common';
import { saveAs } from '@progress/kendo-file-saver';

@Component({
  selector: 'grc-department-grid',
  templateUrl: './department-grid.component.html',
  styleUrls: ['./department-grid.component.scss'],
  providers: [DatePipe]
})
export class DepartmentGridComponent implements OnInit {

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
  public dialogBoxTitle: string = "master.common.take.deactivate";
  public exportDisable = true;
  public btnDisable: boolean = false;

  public hasWriteAccess: boolean = false;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public today = new Date();
  public profileName: any;

  constructor(private masterService: MasterService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router, private fb: UntypedFormBuilder,private datePipe: DatePipe,) {
   
  }

  ngOnInit(): void {
    this.initilization();
   
  }
  public initilization(): void {
    this.profileName = sessionStorage.getItem("username");
    this.gridView = this.gridData;
    this.hasWritePermission();
    this.getAllDepartmentDetails();
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }

  public getAllDepartmentDetails() {
    this.loading = true;
    this.gridData = [];

    this.masterService.getAllDepartment().subscribe(
      (res: any) => {
        this.gridData = res.result;
        let sortOrder = ['Y', 'N'];
        this.gridData.forEach((element: any, index) => {
          this.gridData[index].isRemaks = element.activeFlag === 'Y' ? true : false
        })
        this.exportDisable = this.gridData.length > 0 ? false : true;
        this.gridData.sort((a, b) => {
          return sortOrder.indexOf(a.activeFlag) - sortOrder.indexOf(b.activeFlag);
      });
        this.loading = false;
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
    this.router.navigate(["/side-navbar", "create-department-master"]);
  }



  public editHandler(event) {
    this.masterService.department = event.dataItem;
    this.router.navigate(["/side-navbar", "edit-department-master"], {
      queryParams: {
        editable: true,
        viewPage: false
      }
    })
  }

  public viewHandler(control) {
    this.masterService.department = control;
    this.router.navigate(["/side-navbar", "view-department-master"], {
      queryParams: {
        editable: false,
        viewPage: true
      }
    })
  }

  public removeHandler(data) {
    this.department = data;
    console.log("ss",data)
    this.departmentIdforDelete = this.department.departmentId;
    if (this.department.activeFlag == "Y") {
      this.dialogBoxTitle = "master.common.take.deactivate";
    } else {
      this.dialogBoxTitle = "master.common.take.activate";
    }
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
    this.getAllDepartmentDetails();
  }

  /**method softdeletes Department from both backend and front end**/
  public removeDepartment() {
    const deptObj = {
      departmentId: this.departmentIdforDelete,
      remarks: this.deleteForm.get('remarks').value
    };
    if (this.deleteForm.valid) {
      if (this.department.activeFlag == "Y") {
        this.btnDisable = true;
        this.masterService.inactiveDepartment(deptObj).subscribe(
          (res) => {
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.common.department.success'));
            this.btnDisable = false;
            this.getAllDepartmentDetails();
          },
          (error) => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.common.department.error'));
          },
          () => {
            this.closeDeleteConfirmationDialog()
          });
      } else {
        this.btnDisable = true;
        this.masterService.activeDepartment(deptObj).subscribe(
          (res) => {
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.department.actiavted.msg'));
            this.btnDisable = false;
            this.getAllDepartmentDetails();
          },
          (error) => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.department.actiavted.error'));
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
    let roles = ["ROLE_DPT_W_ERM"];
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
          colSpan: 1,
          color: 'black',
          textAlign: 'left',
          fontSize: 16,
          bold: true,
        },
        {
          value: 'Department List',
          color: 'black',
          colSpan: 1,
          textAlign: 'center',
          fontSize: 16,
          bold: true,
        }, {
          value: profileAndDate,
          color: 'black',
          colSpan: 5,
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
      saveAs(dataUrl, `Department list.xlsx`);
    });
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
  get headerImageUrl(): string {
    return 'assets/images/lulu.png' + '?timestamp=' + Date.now();
  }
  
}
