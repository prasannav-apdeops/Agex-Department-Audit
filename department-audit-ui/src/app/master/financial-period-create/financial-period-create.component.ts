import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { FinacialPeriodMaster } from '../model/organization';
import { MasterService } from '../service/master.service'
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-financial-period-create',
  templateUrl: './financial-period-create.component.html',
  styleUrls: ['./financial-period-create.component.scss']
})
export class FinancialPeriodCreateComponent implements OnInit {

  public financialPeriodForm: UntypedFormGroup;
  public finacialPeriodMaster: FinacialPeriodMaster;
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
  public financialPeriodList: any;
  public title: string = 'master.financialPeriod.create';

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
    this.getAllFinacialPeriod();
    this.hasWritePermission();
    if (this.editable || this.viewPage) {
      this.finacialPeriodMaster = this.masterService.finacialPeriodMaster;
      this.finacialYearId = this.finacialPeriodMaster.financialPeriodId
      this.setValuesToFields(this.finacialPeriodMaster);
    }
    if (this.viewPage) {
      this.title = "Financial Period View";
    } else if (this.editable) {
      this.title = "Financial Period Edit";
    }
  }
  public changeFinancialPeriod(): void {
    let trimValue = this.financialPeriodForm.value
    this.financialPeriodForm.patchValue({
      financialPeriod: trimValue.financialPeriod?.trim()
    })
    this.duplicateCheck(this.financialPeriodForm)
  }
  public duplicateCheck(eve: any): void {
    if (this.financialPeriodList?.length > 0) {
      const userExists = this.financialPeriodList.some((user: any) => user.financialPeriod == (eve.target?.value === undefined ? eve.value.financialPeriod : eve.target.value) && user.activeFlag == 'Y');
      if (userExists) {
        this.showCustomError = true;
        this.customError = "Financial Period Already exists";
        this.customError = this.ewsNotificationService.getLangVal('master.risk.period.already.exists');
      } else {
        this.showCustomError = false;
      }
    }
  }

  public getAllFinacialPeriod(): void {
    this.masterService.getAllFinacialPeriod().subscribe(
      res => {
        this.financialPeriodList = res.result;
      },
      err => {
      },

    );
  }

  public createForm(): void {
    this.financialPeriodForm = this.fb.group({
      financialPeriod: new UntypedFormControl(null, Validators.required),
    });
  }

  public setValuesToFields(financial: FinacialPeriodMaster) {
    this.financialPeriodForm.controls['financialPeriod'].setValue(financial.financialPeriod);
  }

  public editDepartment(): void {
    this.editable = true;
    this.viewPage = false;
    this.title = "Financial Period Edit";
  }

  public cancel(): void {
    this.router.navigate(["/side-navbar", "view-financial-period-grid"]);
  }

  public viewGrid(): void {
    this.router.navigate(["/side-navbar", "view-financial-period-grid"]);
  }

  public createFinacialYear(val: any): void {
    if (this.financialPeriodForm.valid) {
      const json = {
        financialPeriod: this.financialPeriodForm.value.financialPeriod,
        financialPeriodDesc: this.financialPeriodForm.value.financialPeriod,
        remarks: null
      }
      this.btnDisable = true;
      if (val == 'save') {
        this.masterService.createFinancialPeriod(json).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "view-financial-period-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.finacial.period.created'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.finacial.period.created.error'));
            this.btnDisable = false;
          },
          () => {

          }
        );
      } else {
        const jsonEdit = {
          financialPeriod: this.financialPeriodForm.value.financialPeriod,
          financialPeriodDesc: this.financialPeriodForm.value.financialPeriod,
          remarks: null,
          financialPeriodId: this.finacialPeriodMaster.financialPeriodId
        }
        this.masterService.updateFinacialPeriod(jsonEdit).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "view-financial-period-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.finacial.period.updated'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.finacial.period.updated.error'));
            this.btnDisable = false;
          },
          () => {

          }
        );
      }
    }
    else {
      this.financialPeriodForm.markAllAsTouched();
    }
  }

  public hasWritePermission(): void {
    let roles = ["ROLE_FP_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

}
