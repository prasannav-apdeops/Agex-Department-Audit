import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Risk } from '../models/library';
import { RiskLibraryService } from '../services/library.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
@Component({
  selector: 'grc-risk-library-standalone',
  templateUrl: './risk-library-standalone.component.html',
  styleUrls: ['./risk-library-standalone.component.scss']
})
export class RiskLibraryStandaloneComponent implements OnInit {

  public riskCreationForm: UntypedFormGroup;
  public risk: Risk;
  public organizationList: any;
  public departmentList: any;
  public financialYearList: any;
  public financialPeriodList: any;
  public riskOwnerList: any;
  public riskCategoryList: any;
  public riskSubCategoryList: any;
  public dropDownValues: any;
  public editable: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public title: string = "itrisk.management.risk.library.createrisk";
  public routerSubscription: Subscription;
  public isDisabled = true;
  public riskIdForEdit;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;

  constructor(private fb: UntypedFormBuilder,
    private riskLibraryService: RiskLibraryService,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute,
    private router: Router) {
    /**read parametes from router**/
    this.routerSubscription = this.activatedRoute.queryParams.subscribe(params => {
      this.editable = params["editable"] ? JSON.parse(params["editable"]) : false;
      this.viewPage = params["viewPage"] ? JSON.parse(params["viewPage"]) : false;
      this.isParmsLoaded = true;
    });
  }

  ngOnInit(): void {
    this.hasWritePermission();
    this.createForm();
    this.loadOrganizationDetail();
    this.loadGetAllMaster();
    this.loadGetAllDepartment();
    if (this.editable) {
      this.title = "itrisk.management.risk.library.editrisk";
    } else if (this.viewPage) {
      this.title = "itrisk.management.risk.library.viewrisk";
    }
    if (this.editable || this.viewPage) {
      this.risk = this.riskLibraryService.risk;
      this.riskIdForEdit = this.risk.riskId
      //this.setValuesToFields(this.risk);
      window.setTimeout(() => this.setValuesToFields(this.risk), 1000);
    }
  }

  public loadGetAllDepartment(): void {
    this.riskLibraryService.getAllDepartment().subscribe((response: any) => {
      this.departmentList = response.result.filter((res: any) => res.activeFlag == 'Y');
    })
  };

  public loadOrganizationDetail(): void {
    this.riskLibraryService.getAllOrganizations().subscribe((response: any) => {
      this.organizationList = response.result.filter((res: any) => res.activeFlag == 'Y');
    })
  };

  public loadGetAllMaster(): void {
    this.riskLibraryService.getAllMaster().subscribe((response: any) => {
      this.dropDownValues = response.result;
      this.financialYearList = this.dropDownValues.financialYear;
      this.financialPeriodList = this.dropDownValues.financialPeriod;
      this.riskCategoryList = this.dropDownValues.categoryAndSubcategory;
      this.riskOwnerList = this.dropDownValues.riskOwner;
    })
  }

  public categoryList(data: any): void {
    this.riskCreationForm.controls['riskSubCategory'].reset();
    this.riskSubCategoryList = [];
    let riskSubCategory = this.riskCategoryList.find((categoryValue: any) =>
      categoryValue.riskCategory == data)
    this.riskSubCategoryList = riskSubCategory.riskSubCategory;
  }

  public createForm() {
    this.riskCreationForm = this.fb.group({
      financialYear: new UntypedFormControl(null),
      financialPeriod: new UntypedFormControl(null),
      organization: new UntypedFormControl(null),
      department: new UntypedFormControl(null),
      riskOwner: new UntypedFormControl(null),
      riskCategory: new UntypedFormControl(null,Validators.required),
      riskSubCategory: new UntypedFormControl(null),
      source: new UntypedFormControl(null),
      riskDesc: new UntypedFormControl(null),
      reason: new UntypedFormControl(null),
    });
  }
  public setValuesToFields(risk: Risk) {
    this.loadGetAllMaster();
    this.riskCreationForm.controls['financialYear'].setValue(risk.financialYear);
    this.riskCreationForm.controls['financialPeriod'].setValue(risk.financialPeriod);
    this.riskCreationForm.controls['organization'].setValue(risk.organization);
    this.riskCreationForm.controls['department'].setValue(risk.department);
    this.riskCreationForm.controls['riskOwner'].setValue(risk.riskOwner);
    this.riskCreationForm.controls['riskCategory'].setValue(risk.riskCategory);

    this.riskCreationForm.controls['riskSubCategory'].reset();
    this.riskSubCategoryList = [];
    let riskSubCategory = this.riskCategoryList.find((categoryValue: any) =>
      categoryValue.riskCategory == risk.riskCategory)
    this.riskSubCategoryList = riskSubCategory.riskSubCategory;
    
    this.riskCreationForm.controls['riskSubCategory'].setValue(risk.riskSubCategory);
    this.riskCreationForm.controls['source'].setValue(risk.source);
    this.riskCreationForm.controls['riskDesc'].setValue(risk.riskDesc);
    this.riskCreationForm.controls['reason'].setValue(risk.reason);
  }

  public createRisk() {
    if (this.riskCreationForm.valid) {
      this.risk = this.riskCreationForm.value;
      this.btnDisable = true;
      this.riskLibraryService.createRisk(this.risk).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.library.riskiscreated'));
          this.viewPage = true;
          this.btnDisable = false;
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.library.errorwhilecreatingrisk'));
        },
        () => {
          this.router.navigate(["/side-navbar", "risk-library-standalone-grid"]);
        }
      );
    }
    else {
      this.riskCreationForm.markAllAsTouched();
    }
  }
  public updateRisk() {
    if (this.riskCreationForm.valid) {
      this.risk = this.riskCreationForm.value;
      this.risk.riskId = this.riskIdForEdit;
      this.btnDisable = true;
      this.riskLibraryService.updaterisk(this.risk).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.library.riskisupdated'));
          this.viewGrid();
          this.btnDisable = false;
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.library.errorwhileupdatingrisk'));
        },
        () => { }
      );
    } else {
      this.riskCreationForm.markAllAsTouched();
    }
  }
  public editRisk() {
    this.editable = true;
    this.viewPage = false;
    this.title = "itrisk.management.risk.library.editrisk";
  }
  public cancel() {
    this.router.navigate(["/side-navbar", "risk-library-standalone-grid"]);
  }

  public viewGrid() {
    this.router.navigate(["/side-navbar", "risk-library-standalone-grid"]);
  }

  public hasWritePermission() {
    let roles = ["ROLE_RLIB_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

}
