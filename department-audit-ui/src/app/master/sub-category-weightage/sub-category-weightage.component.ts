import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { JwtTokenService } from '../../services/jwt-token.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { RiskCategoryMaster } from '../model/organization';
import { MasterService } from '../service/master.service'

@Component({
  selector: 'grc-sub-category-weightage',
  templateUrl: './sub-category-weightage.component.html',
  styleUrls: ['./sub-category-weightage.component.scss'],
})
export class SubCategoryWeightageComponent implements OnInit {

  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public gridData: any[];
  public gridView: any[];
  public riskCategoryMaster: RiskCategoryMaster;
  public isLoading: boolean = true;
  public minGridHeight = "125px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public hasWriteAccess: boolean = false;
  public sortDescriptor: Array<SortDescriptor>;
  public btnDisable: boolean = false;
  public isSaveSubCategory = false;
  public isWeightageMessage = false;

  constructor(private masterService: MasterService,
    private ewsNotificationService: EwsNotificationService,
  ) {

  }

  ngOnInit(): void {
    this.initilization();
  }

  public initilization(): void {
    this.getAllCategorySubCategory();
    this.getScreenSize();
    this.gridView = this.gridData;
    this.hasWritePermission();
  }

  public getAllCategorySubCategory(): void {
    this.isLoading = true;
    this.gridData = [];
    this.masterService.getAllSubCategoryWeightage().subscribe(
      res => {

        console.log('res', res)
        let subCategoryRisk = res.result;
        let finalArray = [];
        subCategoryRisk.forEach((element: any) => {
          let json = {
            riskCategoryId: element.riskCategoryId,
            riskCategory: element.riskCategory,
            totalWeightageForRow: element.weightage,  // Initial weightage (before summing)
            riskSubCategory: [{
              riskCategoryId: element.riskCategoryId,
              riskCategory: element.riskCategory,
              riskSubCategory: element.riskSubCategory,
              riskSubCategoryId: element.riskSubCategoryId,
              weightage: element.weightage
            }]
          };
          finalArray.push(json);
        });

        const grouped = finalArray.reduce((acc, item) => {
          const existingCategory = acc.find(cat => cat.riskCategoryId === item.riskCategoryId);
          if (existingCategory) {
            existingCategory.riskSubCategory.push(...item.riskSubCategory);
          } else {
            acc.push({ ...item });
          }
          const category = acc.find(cat => cat.riskCategoryId === item.riskCategoryId);
          if (category) {
            category.totalWeightageForRow = category.riskSubCategory.reduce((sum, subCategory) => {
              return sum + Number(subCategory.weightage || 0);
            }, 0);
            console.log(category.totalWeightageForRow);
          }
          return acc;
        }, []);
        this.gridData = grouped;
        this.gridData.forEach((ele: any) => {
          if (ele.totalWeightageForRow == 0) {
            this.isWeightageMessage = true;
            this.isSaveSubCategory = true;
          }
        });
        this.isLoading = false;
        console.log('ks', this.gridData)
      },
      err => {
        this.isLoading = false;
      },
      () => {
        this.isLoading = false;
        this.minGridHeight = "120px";
      }
    );
  }






  /**changes the grid width based on screen size**/
  @HostListener('window:resize', ['$event'])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }



  public hasWritePermission(): void {
    let roles = ["ROLE_RSCW_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public sort: SortDescriptor[] = [{
    field: 'controlId',
    dir: 'desc'
  }];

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



  public onSubCategoryWeightageChange(): void {
    this.isSaveSubCategory = false;
    this.isWeightageMessage = false;
    this.gridData.forEach((ele: any) => {
      let totalSubCategoryWeightage = 0;
      ele.riskSubCategory.forEach((element: any) => {
        if (element.weightage) {
          totalSubCategoryWeightage += element.weightage;
        }
      });
      console.log(totalSubCategoryWeightage)
      ele.totalWeightageForRow = totalSubCategoryWeightage;
      if (ele.totalWeightageForRow == 0) {
        this.isSaveSubCategory = true;
        this.isWeightageMessage = true;
      } else if (ele.totalWeightageForRow > 100) {
        this.isSaveSubCategory = true;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.EWRA.category.weightage.Error'));
      } else if (ele.totalWeightageForRow < 100) {
        this.isSaveSubCategory = true;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.EWRA.category.weightage.Error'));
      }
    });
  }

  public getWeightageClass(totalWeightageForRow: number): any {
    const weightage = totalWeightageForRow;
    if (weightage < 100) {
      return 'red-Text';
    } else if (weightage > 100) {
      return 'red-Text';
    } else {
      return '';
    }
  }

  public SaveData(): void {
    this.isLoading = true;
    this.isSaveSubCategory = true;
    let subCategoryArray: any = [];
    this.gridData.forEach((subCategory: any) => {
      subCategory.riskSubCategory.forEach((element: any) => {
        let finalJson: any = {
          riskSubCategoryId: element.riskSubCategoryId,
          riskSubCategory: element.riskSubCategory,
          riskCategoryId: element.riskCategoryId,
          riskCategory: element.riskCategory,
          weightage: element.weightage
        }
        subCategoryArray.push(finalJson)
      });
    });
    this.masterService.subCategoryWeightageSave(subCategoryArray).subscribe(
      res => {
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.EWRA.category.total.risk.subcategory.weightage.saved'));
        this.getAllCategorySubCategory();
        this.isSaveSubCategory = false;
      },
      err => {
        this.isLoading = false;
        this.isSaveSubCategory = false;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.EWRA.category.total.risk.subcategory.weightage.error'));
      },
      () => {
        this.isSaveSubCategory = false;
        this.minGridHeight = "120px";
      }
    );
  }

}
