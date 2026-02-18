import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { FinacialYearMaster } from '../model/organization';
import { MasterService } from '../service/master.service'
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-financial-year-create',
  templateUrl: './financial-year-create.component.html',
  styleUrls: ['./financial-year-create.component.scss']
})
export class FinancialYearCreateComponent implements OnInit {

  public finacialYearForm: UntypedFormGroup;
  public finacialYearMaster: FinacialYearMaster;
  //public title: string = "master.common.department.create";
  public editable: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public routerSubscription: Subscription;
  public finacialYearId: any;
  public DepList: any;
  public customError: string;
  public showCustomError: boolean = false;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;
  public financialYearList: any;
  public title: string = 'master.financialYear.create';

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
    this.createForm();
    this.getAllFinacialYear();
    this.hasWritePermission();
    if (this.editable || this.viewPage) {
      this.finacialYearMaster = this.masterService.finacialYearMaster;
      this.finacialYearId = this.finacialYearMaster.financialYearId
      this.setValuesToFields(this.finacialYearMaster);
    }
    if (this.viewPage) {
      this.title = "Financial Year View";
    } else if (this.editable) {
      this.title = "Financial Year Edit";
    }
  }

  public duplicateCheck(eve) {
    if (this.financialYearList?.length > 0) {
      const userExists = this.financialYearList.some((user: any) => user.financialYear == (eve.target?.value === undefined ? eve.value.financialYear : eve.target.value) && user.activeFlag == 'Y');
      if (userExists) {
        this.showCustomError = true;
        this.customError = this.ewsNotificationService.getLangVal('master.risk.year.already.exists');
      } else {
        this.showCustomError = false;
      }
    }
  }

  public getAllFinacialYear(): void {
    this.masterService.getAllFinacialYear().subscribe(
      res => {
        this.financialYearList = res.result.filter((res: any) => res.deleteFlag != 'D');
      },
      err => {
      },

    );
  }

  public createForm() {
    this.finacialYearForm = this.fb.group({
      financialYear: new UntypedFormControl(null, [Validators.required, Validators.minLength(4)]),
    });
  }

  public setValuesToFields(department: FinacialYearMaster) {
    this.finacialYearForm.controls['financialYear'].setValue(department.financialYear);
  }

  public editDepartment() {
    this.editable = true;
    this.viewPage = false;
    this.title = "Financial Year Edit";
  }

  public cancel() {
    this.router.navigate(["/side-navbar", "view-financial-year-grid"]);
  }

  public viewGrid() {
    this.router.navigate(["/side-navbar", "view-financial-year-grid"]);
  }

  public changeFinancialPeriod(): void {
    let trimValue = this.finacialYearForm.value
    this.finacialYearForm.patchValue({
      financialYear: trimValue.financialYear?.trim()
    })
    this.duplicateCheck(this.finacialYearForm)
  }
  public createFinacialYear(val) {
    if (this.finacialYearForm.valid) {
      const json = {
        financialYear: this.finacialYearForm.value.financialYear,
        financialYearDesc: this.finacialYearForm.value.financialYear,
        remarks: null
      }
      this.btnDisable = true;
      if (val == 'save') {
        this.masterService.createFinancialYear(json).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "view-financial-year-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.finacial.year.created'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.finacial.year.created.error'));
            this.btnDisable = false;
          },
          () => {

          }
        );
      } else {
        const jsonEdit = {
          financialYear: this.finacialYearForm.value.financialYear,
          financialYearDesc: this.finacialYearForm.value.financialYear,
          remarks: null,
          financialYearId: this.finacialYearMaster.financialYearId
        }
        this.masterService.updateFinancialYear(jsonEdit).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "view-financial-year-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.finacial.year.updated'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.finacial.year.updated.error'));
            this.btnDisable = false;
          },
          () => {

          }
        );
      }
    }
    else {
      this.finacialYearForm.markAllAsTouched();
    }
  }

  public hasWritePermission() {
    let roles = ["ROLE_FY_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  numberOnly(event: any): boolean {
    const charCode = (event.which) ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

}
