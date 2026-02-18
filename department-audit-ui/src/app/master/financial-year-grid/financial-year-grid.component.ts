import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { JwtTokenService } from '../../services/jwt-token.service';
import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { FinacialYearMaster } from '../model/organization';
import { MasterService } from '../service/master.service'
import { saveAs } from '@progress/kendo-file-saver';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'grc-financial-year-grid',
  templateUrl: './financial-year-grid.component.html',
  styleUrls: ['./financial-year-grid.component.scss'],
  providers: [DatePipe]

})
export class FinancialYearGridComponent implements OnInit {

  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public gridData: any[];
  public gridView: any[];
  public allUsers: any;
  public deleteForm: UntypedFormGroup;
  public showDeleteConfirmationDialog: boolean = false;
  public userId: string;
  public finacialYear: FinacialYearMaster;
  public loading: boolean = true;
  public minGridHeight = "125px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public autoId = 0;
  public departmentIdforDelete: any;
  public exportDisable = true;
  public hasWriteAccess: boolean = false;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public profileName: any;
  public today = new Date();
  public dialogBoxTitle: string = "master.common.take.deactivate";
  public btnDisable: boolean = false;

  constructor(private masterService: MasterService,
    private datePipe: DatePipe,
    private ewsNotificationService: EwsNotificationService,
    private router: Router, private fb: UntypedFormBuilder) {

  }

  ngOnInit(): void {
    this.initilization();
  }



  public initilization(): void {
    this.profileName = sessionStorage.getItem("username");
    this.getAllFinacialYear();
    this.getScreenSize();
    this.allData = this.allData.bind(this);
    this.gridView = this.gridData;
    this.hasWritePermission();
  }
  public getAllFinacialYear(): void {
    this.loading = true;
    this.gridData = [];
    this.masterService.getAllFinacialYear().subscribe(
      res => {
        this.gridData = res.result;
        let sortOrder = ['Y', 'N'];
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

  public createfinancialYear(): void {
    this.router.navigate(["/side-navbar", "create-financial-year-master"]);
  }



  public editHandler(event: any): void {
    this.masterService.finacialYearMaster = event.dataItem;
    this.router.navigate(["/side-navbar", "edit-financial-year-master"], {
      queryParams: {
        editable: true,
        viewPage: false
      }
    })
  }

  public viewHandler(control: any) {
    this.masterService.finacialYearMaster = control;
    this.router.navigate(["/side-navbar", "view-financial-year-master"], {
      queryParams: {
        editable: false,
        viewPage: true
      }
    })
  }

  public removeHandler(event: any): void {
    this.finacialYear = event;
    console.log("dddd", this.finacialYear)
    if (this.finacialYear.activeFlag == "Y") {
      this.dialogBoxTitle = "master.common.take.deactivate";
    } else {
      this.dialogBoxTitle = "master.common.take.activate";
    }
    this.showDeleteConfirmationDialog = true;
    this.createDeleteForm();
  }
  public closeDeleteConfirmationDialog(): void {
    this.showDeleteConfirmationDialog = false;
    this.btnDisable = false;
    this.getAllFinacialYear();
  }

  public createDeleteForm(): void {
    this.deleteForm = this.fb.group({
      remarks: new UntypedFormControl(null, Validators.required),
    });
  }
  public cancelDelete(): void {
    this.closeDeleteConfirmationDialog();
  }

  public financialYearActivateOrDeactivate(): void {
    const finalJson = {
      financialYearId: this.finacialYear.financialYearId,
      remarks: this.deleteForm.get('remarks').value
    };
    if (this.deleteForm.valid) {
      if (this.finacialYear.activeFlag == "Y") {
        this.btnDisable = true;
        this.masterService.inactiveFinancialYear(finalJson).subscribe(
          (res) => {
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.finacial.year.deactiavted.msg'));
            this.btnDisable = false;
          },
          (error) => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.finacial.year.deactiavted.error'));
          },
          () => {
            this.closeDeleteConfirmationDialog()
          });
      } else {
        this.btnDisable = true;
        this.masterService.activeFinancialYear(finalJson).subscribe(
          (res) => {
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.finacial.year.actiavted.msg'));
            this.btnDisable = false;
          },
          (error) => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.finacial.year.actiavted.error'));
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
  public getScreenSize(): void {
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
    let roles = ["ROLE_FY_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public sort: SortDescriptor[] = [{
    field: 'controlId',
    dir: 'desc'
  }];

  public onExportItemClick(item: any): void {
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
  public onFilterChange(event: any): void {
    this.filters = event;
  }

  /**called whenever sorting is applied on grid 
   * and returns all SortDescriptor array**/
  public onSortChange(event: any): void {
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
          value: 'Financial Year List',
          color: 'black',
          colSpan: 1,
          textAlign: 'center',
          fontSize: 16,
          bold: true,
        }, {
          value: profileAndDate,
          color: 'black',
          colSpan: 4,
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
      saveAs(dataUrl, `Financial Year list.xlsx`);
    });
  }
}

