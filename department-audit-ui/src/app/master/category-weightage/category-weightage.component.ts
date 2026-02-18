import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { JwtTokenService } from '../../services/jwt-token.service';
import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { RiskCategoryMaster } from '../model/organization';
import { MasterService } from '../service/master.service'
import { saveAs } from '@progress/kendo-file-saver';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'grc-category-weightage',
  templateUrl: './category-weightage.component.html',
  styleUrls: ['./category-weightage.component.scss'],
  providers: [DatePipe]
})
export class CategoryWeightageComponent implements OnInit {

  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public gridData: any[];
  public gridView: any[];
  public allUsers: any;
  public userId: string;
  public riskCategoryMaster: RiskCategoryMaster;
  public minGridHeight = "125px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public autoId = 0;
  public hasWriteAccess: boolean = false;
  public weightageVal = 0
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public profileName: any;
  public today = new Date();
  public btnDisable: boolean = false;
  public categorySubcategory: any = [];
  public isLoading = false;
  public isWeightageMessage = false;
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
    this.getAllCategory();
    this.getScreenSize();
    this.gridView = this.gridData;
    this.hasWritePermission();
  }

  public getAllCategory(): void {
    this.gridData = [];
    this.isLoading = true;
    this.categorySubcategory = [];
    this.isWeightageMessage = false;
    this.masterService.getAllCategoryWeightage().subscribe(
      res => {
        this.gridData = res.result;
        this.totalWeightage = 0;  // Initialize total weightage
        this.gridData.forEach((ele: any,index:any) => {
          this.gridData[index].weightage = ele.weightage == undefined ? 0 : ele.weightage;
          if (ele.weightage) {
            this.totalWeightage += ele.weightage;
          }
          if (this.totalWeightage > 100 || this.totalWeightage < 100) {
            this.isSaveCategory = true;
          }else if (ele.weightage == 0) {
            this.isSaveCategory = true;
            this.isWeightageMessage = true;
          } else {
            this.isSaveCategory = false;
          }
        });
        this.isLoading = false;
      },
      err => {
        this.isLoading = false;
      },
      () => {
        this.isLoading = false;
        this.minGridHeight = "120px";
      });
  }

  public isSaveCategory = true;

  public totalWeightage: any;
  onChange(): any {
    this.totalWeightage = 0;  
    this.isWeightageMessage = false;
    this.gridData.forEach((ele: any) => {
      if (ele.weightage) {
        this.totalWeightage += ele.weightage;
      }
      if (this.totalWeightage > 100 || this.totalWeightage < 100) {
        this.isSaveCategory = true;
        this.ewsNotificationService.showErrorNotification(
          this.ewsNotificationService.getLangVal('itrisk.EWRA.category.weightage.Error')
        );
      }else if (ele.weightage == 0) {
        this.isWeightageMessage = true;
      } else {
        this.isSaveCategory = false;
      }
    });
    return this.totalWeightage;
  }



  public SaveData() {
    this.isSaveCategory = true;
    this.isLoading = true;
    let categoryArray: any = [];
    this.gridData.forEach((element: any) => {
      let finalJson: any = {
        riskCategoryId: element.riskCategoryId,
        riskCategory: element.riskCategory,
        weightage: element.weightage
      }
      categoryArray.push(finalJson)
    });
    this.masterService.categoryWeightageSave(categoryArray).subscribe(
      res => {
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.EWRA.category.total.risk.category.weightage.saved'));
        this.getAllCategory();
        this.isSaveCategory = false;
      },
      err => {
        this.isSaveCategory = false;
        this.isLoading = false;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.EWRA.category.total.risk.category.weightage.error'));
      },
      () => {
        this.isSaveCategory = false;
        this.minGridHeight = "120px";
      });
  }

  public editHandler(event: any): void {
    this.masterService.riskCategoryMaster = event.dataItem;
    this.router.navigate(["/side-navbar", "edit-risk-category-master"], {
      queryParams: {
        editable: true,
        viewPage: false
      }
    })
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

  public hasWritePermission(): void {
    let roles = ["ROLE_RCW_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public sort: SortDescriptor[] = [{
    field: 'controlId',
    dir: 'desc'
  }];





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




}
