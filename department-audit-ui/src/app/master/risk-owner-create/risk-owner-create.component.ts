import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { RiskOwnerMaster } from '../model/organization';
import { MasterService } from '../service/master.service'
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-risk-owner-create',
  templateUrl: './risk-owner-create.component.html',
  styleUrls: ['./risk-owner-create.component.scss']
})
export class RiskOwnerCreateComponent implements OnInit {
 
  public riskOwnerForm: UntypedFormGroup;
  public riskOwnerMaster: RiskOwnerMaster;
  public editable: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public routerSubscription: Subscription;
  public DepList: any;
  public customError: string;
  public showCustomError: boolean = false;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;
  public riskOwnerList: any;
  public title: string = 'master.RiskOwner.create';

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
    this.getAllRiskOwnerMaster();
    this.hasWritePermission();
    if (this.editable || this.viewPage) {
      this.riskOwnerMaster = this.masterService.riskOwnerMaster;
      this.setValuesToFields(this.riskOwnerMaster);
    }
    if (this.viewPage) {
      this.title = "View Risk Owner";
    } else if (this.editable) {
      this.title = "Edit Risk Owner";
    }

  }
  public changeFinancialPeriod(): void {
    let trimValue = this.riskOwnerForm.value
    this.riskOwnerForm.patchValue({
      riskOwner: trimValue.riskOwner?.trim()
    })
    this.duplicateCheck(this.riskOwnerForm)
  }
  public duplicateCheck(eve: any): void {
    if (this.riskOwnerList?.length > 0) {
      const userExists = this.riskOwnerList.some((user: any) => user.riskOwner == (eve.target?.value === undefined ? eve.value.riskOwner : eve.target.value) && user.activeFlag == 'Y');
      if (userExists) {
        this.showCustomError = true;
        this.customError = this.ewsNotificationService.getLangVal('master.risk.ownwer.already.exists');
      } else {
        this.showCustomError = false;
      }
    }
  }

  public getAllRiskOwnerMaster(): void {
    this.masterService.getAllRiskOwnerMaster().subscribe(
      res => {
        this.riskOwnerList = res.result;
      },
      err => {
      },

    );
  }

  public createForm(): void {
    this.riskOwnerForm = this.fb.group({
      riskOwner: new UntypedFormControl(null, Validators.required),
    });
  }

  public setValuesToFields(financial: RiskOwnerMaster) {
    this.riskOwnerForm.controls['riskOwner'].setValue(financial.riskOwner);
  }

  public editRiskOwner(): void {
    this.editable = true;
    this.viewPage = false;
    this.title = "Edit Risk Owner";
  }

  public cancel(): void {
    this.router.navigate(["/side-navbar", "view-risk-owner-grid"]);
  }

  public viewGrid(): void {
    this.router.navigate(["/side-navbar", "view-risk-owner-grid"]);
  }

  public createRiskOwner(val: any): void {
    if (this.riskOwnerForm.valid) {
      const json = {
        riskOwner: this.riskOwnerForm.value.riskOwner,
        riskOwnerDesc: this.riskOwnerForm.value.riskOwner,
        remarks: null
      }
      this.btnDisable = true;
      if (val == 'save') {
        this.masterService.createRiskOwner(json).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "view-risk-owner-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.risk.owner.created'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.risk.owner.created.error'));
            this.btnDisable = false;
          },
          () => {

          }
        );
      } else {
        const jsonEdit = {
          riskOwner: this.riskOwnerForm.value.riskOwner,
          riskOwnerDesc: this.riskOwnerForm.value.riskOwner,
          remarks: null,
          riskOwnerId: this.riskOwnerMaster.riskOwnerId
        }
        this.masterService.updateRiskOwner(jsonEdit).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "view-risk-owner-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.risk.owner.updated'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.risk.owner.updated.error'));
            this.btnDisable = false;
          },
          () => {

          }
        );
      }
    }
    else {
      this.riskOwnerForm.markAllAsTouched();
    }
  }

  public hasWritePermission(): void {
    let roles = ["ROLE_RO_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }


}

