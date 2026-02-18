import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { RiskCategoryMaster } from '../model/organization';
import { MasterService } from '../service/master.service'
import { JwtTokenService } from 'src/app/services/jwt-token.service';
@Component({
  selector: 'grc-risk-category-create',
  templateUrl: './risk-category-create.component.html',
  styleUrls: ['./risk-category-create.component.scss']
})
export class RiskCategoryCreateComponent implements OnInit {

  public riskCategoryForm: UntypedFormGroup;
  public riskSubCategoryForm: UntypedFormGroup;
  public riskCategoryMaster: RiskCategoryMaster;
  public editable: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public routerSubscription: Subscription;
  public DepList: any;
  public customError: string;
  public showCustomError: boolean = false;
  public customError1: string;
  public showCustomError1: boolean = false;
  public hasWriteAccess: boolean = false;
  public riskCategoryList: any;
  public title: string = 'Create Risk Category';
  public isAddRiskSubCategory = false;
  public isCreateCategory = false;
  public isriskSubCategory = false;
  public addSubCategoryList: any = [];
  public isAddSubcategory = false;
  public editTableValue: any;
  public isEditTable = false;
  public riskCategoryView: string;
  public riskCategoryDescriptionView: string;
  public subDisable:boolean = false
  constructor(private fb: UntypedFormBuilder,
    private masterService: MasterService,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute,
    private router: Router) {
    this.routerSubscription = this.activatedRoute.queryParams.subscribe(params => {
      this.editable = params["editable"] ? JSON.parse(params["editable"]) : false;
      this.viewPage = params["viewPage"] ? JSON.parse(params["viewPage"]) : false;
      this.isParmsLoaded = true;
    });
  }

  ngOnInit(): void {
    this.createRIskCategory();
    this.getAllriskCategoryMaster();
    this.hasWritePermission();


  }




  public duplicateCheck(eve: any): void {
    if (this.riskCategoryList?.length > 0) {
      const userExists = this.riskCategoryList.some((user: any) => user.riskCategory == (eve.target?.value === undefined ? eve.value.riskCategory : eve.target.value) && user.activeFlag == 'Y');
      if (userExists) {
        this.showCustomError = true;
        this.customError = this.ewsNotificationService.getLangVal('master.risk.category.already.exists');
      } else {
        this.showCustomError = false;
      }
    }
  }

  public duplicateCheckSub(eve: any) {
    if (this.addSubCategoryList?.length > 0) {
      const SubCategoryExists = this.addSubCategoryList.some((user: any) => user.riskSubCategory == eve.target?.value);
      if (SubCategoryExists) {
        this.showCustomError1 = true;
        this.subDisable = true;
        this.customError1 = this.ewsNotificationService.getLangVal('master.risk.Subcategory.already.exists');
      }else{
        this.showCustomError1 = false;
        this.subDisable = false;
      }
    }
  }

  public getAllriskCategoryMaster(): void {
    this.masterService.getAllCategorySubCategory().subscribe(
      res => {
        this.riskCategoryList = res.result;
        if (this.editable || this.viewPage) {
          let filterJson = this.riskCategoryList.find((obj: any) => obj.riskCategoryId == this.masterService.riskCategoryMaster.riskCategoryId);
          this.riskCategoryMaster = filterJson;
          this.riskCategoryView = this.riskCategoryMaster.riskCategory;
          this.riskCategoryDescriptionView = this.riskCategoryMaster.riskCategoryDescription;
          this.setValuesToFields(this.riskCategoryMaster);
          if (this.viewPage) {
            this.title = "View Risk Category";
            this.loadAddCategoryList();
          } else if (this.editable) {
            this.title = "Edit Risk Category";
            this.loadAddCategoryList();
          }
          ``
        }
      },
      err => {
      },

    );
  }
  public loadAddCategoryList(): void {
    this.addSubCategoryList = this.addSubCategoryList.length === 0 ? this.riskCategoryMaster?.riskSubCategory : this.addSubCategoryList;
    this.isAddRiskSubCategory = this.addSubCategoryList.length > 0 ? true : false;
    this.isriskSubCategory = this.addSubCategoryList.length > 0 ? true : false;
    if (this.isAddRiskSubCategory) {
      this.checkValidator();
    }
  }

  public createRIskCategory(): void {
    this.riskCategoryForm = this.fb.group({
      riskCategory: new UntypedFormControl(null, Validators.required),
      riskCategoryDescription: new UntypedFormControl(null, Validators.required),

    });
    this.createRiskSubCategory();
  }
  public createRiskSubCategory(): void {
    this.riskSubCategoryForm = this.fb.group({
      riskSubCategory: new UntypedFormControl(null),
      riskSubCategoryDescription: new UntypedFormControl(null),
      id: new UntypedFormControl(null),
    });
  }
  public setValuesToFields(riskCategory: RiskCategoryMaster) {
    this.riskCategoryForm.controls['riskCategory'].setValue(riskCategory.riskCategory);
    this.riskCategoryForm.controls['riskCategoryDescription'].setValue(riskCategory.riskCategoryDescription);
  }


  public editriskCategory(): void {
    this.editable = true;
    this.viewPage = false;
    this.title = "Edit Risk Category";
  }

  public cancel(): void {
    this.router.navigate(["/side-navbar", "view-risk-category-grid"]);
  }

  public viewGrid(): void {
    this.router.navigate(["/side-navbar", "view-risk-category-grid"]);
  }


  public createRiskCategory(val: any): void {
    if ((this.isriskSubCategory && this.addSubCategoryList.length === 0)) {
      this.riskSubCategoryForm.markAllAsTouched();
      this.isCreateCategory = true;
    }
    if ((this.riskCategoryForm.valid && this.riskSubCategoryForm.valid) || (this.riskCategoryForm.valid && this.addSubCategoryList.length > 0)
    ) {
      const json = {
        riskCategory: this.riskCategoryForm.value.riskCategory,
        riskCategoryDescription: this.riskCategoryForm.value.riskCategoryDescription,
        remarks: null,
        riskSubCategory: this.addSubCategoryList
      }
      this.isCreateCategory = true;
      if (val == 'save') {
        this.masterService.createRiskCategory(json).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "view-risk-category-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.risk.category.created'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.risk.category.created.error'));
            this.isCreateCategory = false;
          },
          () => {

          }
        );
      } else {
        const jsonEdit = {
          riskCategory: this.riskCategoryForm.value.riskCategory,
          riskCategoryDescription: this.riskCategoryForm.value.riskCategoryDescription,
          remarks: null,
          riskCategoryId: this.riskCategoryMaster.riskCategoryId,
          riskSubCategory: this.addSubCategoryList
        }
        this.masterService.modifyRiskCategory(jsonEdit).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "view-risk-category-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.risk.category.updated'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.risk.category.updated.error'));
            this.isCreateCategory = false;
          },
          () => {

          }
        );
      }
    }
    else {
      this.riskCategoryForm.markAllAsTouched();
    }
  }

  public hasWritePermission(): void {
    let roles = ["ROLE_RC_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public changeRiskCategory(event: any): void {
    if (event.target.checked) {
      this.isriskSubCategory = true;
      this.checkValidator();
    } else {
      this.isriskSubCategory = false;
      this.riskSubCategoryForm.controls['riskSubCategory'].reset();
      this.riskSubCategoryForm.controls['riskSubCategoryDescription'].reset();
      this.isCreateCategory = false;
      this.createRiskSubCategory();
    }

  }

  public checkValidator(): void {
    this.riskSubCategoryForm.controls['riskSubCategory'].setValidators([Validators.required]);
    this.riskSubCategoryForm.controls['riskSubCategoryDescription'].setValidators([Validators.required]);
  }


  public addRiskCategory(): void {
    if (!this.editable) {
      if (this.riskSubCategoryForm.valid) {
        if (this.addSubCategoryList.length > 0) {
          this.isCreateCategory = false;
        }
        if (this.isEditTable) {
          this.particulardeleteIndex(this.editTableValue);
          this.editSubCategoryDataCreate();
        } else {
          this.editSubCategoryDataCreate();
        }
      } else {
        this.riskSubCategoryForm.markAllAsTouched();
      }
    } else {
      if (this.riskSubCategoryForm.valid) {
        if (this.isEditTable) {
          this.particulardeleteIndex(this.editTableValue);
          this.editSubCategoryData();
        } else {
          this.editSubCategoryData();
        }
      } else if (this.riskSubCategoryForm.valid) {
        this.editSubCategoryData();
      } else {
        this.riskSubCategoryForm.markAllAsTouched();
      }

    }
  }

  public editSubCategoryData(): void {
    let json = {
      riskSubCategory: this.riskSubCategoryForm.value.riskSubCategory,
      riskSubCategoryDescription: this.riskSubCategoryForm.value.riskSubCategoryDescription,
      riskCategoryId: this.editTableValue?.riskCategoryId,
    }
    this.riskSubCategoryForm.controls['riskSubCategory'].reset();
    this.riskSubCategoryForm.controls['riskSubCategoryDescription'].reset();
    this.addSubCategoryList.push(json);
    this.isCreateCategory = false;
  }


  public editSubCategory(event: any): void {
    this.editTableValue = event;
    this.isEditTable = true;
    this.riskSubCategoryForm.patchValue({
      riskSubCategory: event.riskSubCategory,
      riskSubCategoryDescription: event.riskSubCategoryDescription,
      id: event.id
    })
  }

  public deleteSubCategory(id: any): void {
    this.particulardeleteIndex(id);
  }

  public particulardeleteIndex(deleteJson: any): void {
    let index = this.addSubCategoryList.findIndex((e: any) => e.riskSubCategory === deleteJson.riskSubCategory);
    if (index !== -1) {
      this.addSubCategoryList.splice(index, 1);
    }
  }

  public editSubCategoryDataCreate(): void {
    let json = {
      riskSubCategory: this.riskSubCategoryForm.value.riskSubCategory,
      riskSubCategoryDescription: this.riskSubCategoryForm.value.riskSubCategoryDescription,
      id: this.isEditTable ? this.riskSubCategoryForm.value.id : this.addSubCategoryList.length + 1
    }
    this.addSubCategoryList.push(json);
    this.riskSubCategoryForm.controls['riskSubCategory'].reset();
    this.riskSubCategoryForm.controls['riskSubCategoryDescription'].reset();
    this.riskSubCategoryForm.controls['riskSubCategoryDescription'].reset();
    this.isCreateCategory = false;
  }

}