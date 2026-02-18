import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { CtrlLibUniqueIdService } from '../services/ctrl-lib-unique-id.service';
import { CtrluniqueId } from '../model/ctrl';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { JwtTokenService } from '../../services/jwt-token.service';

@Component({
  selector: 'grc-ctrl-lib-unique-id-create',
  templateUrl: './ctrl-lib-unique-id-create.component.html',
  styleUrls: ['./ctrl-lib-unique-id-create.component.scss']
})
export class CtrlLibUniqueIdCreateComponent implements OnInit {
  public CtrlUniqueIdForm: UntypedFormGroup;
  public CtrluniqueId: CtrluniqueId;
  public editable: boolean = false;
  public viewPage: boolean = false;
  public dropDownValues: any;
  public seriesId: any;
  public title: string = "Create Unique ID";
  public routerSubscription: Subscription;
  public isParmsLoaded: boolean = false;
  public idPreferenceModuleValues: any;
  public disableYear: boolean = false;
  public disableOrg: boolean = false;
  public showSyntax: boolean = false;
  public finalPreview: any;
  public preferenceModule: any
  public freezeDD: boolean = false;
  public showUpdateConfirmationDialog: boolean = false;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;

  constructor(private fb: UntypedFormBuilder,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private ctrlLibUniqueIdService: CtrlLibUniqueIdService,) {
    /**read parametes from router**/
    this.routerSubscription = this.activatedRoute.queryParams.subscribe(params => {
      this.editable = params["editable"] ? JSON.parse(params["editable"]) : false;
      this.viewPage = params["viewPage"] ? JSON.parse(params["viewPage"]) : false;
      this.isParmsLoaded = true;
    });
  }

  ngOnInit(): void {
    this.createForm();
    this.loadDropdown();
    this.hasWritePermission();
    if (this.editable) {
      this.title = "Edit Unique ID";

    } else if (this.viewPage) {
      this.title = "View Unique ID";
    }
    if (this.editable || this.viewPage) {
      this.freezeDD = true;
      this.CtrluniqueId = this.ctrlLibUniqueIdService.CtrluniqueId;
      this.seriesId = this.CtrluniqueId.seriesId;
      let year = this.CtrluniqueId.preferenceYear
      let org = this.CtrluniqueId.preferenceOganization
      if (org) {
        this.CtrlUniqueIdForm.controls['organization'].setValue("Yes");
      } else {
        this.CtrlUniqueIdForm.controls['organization'].setValue("No");
      }

      if (year) {
        this.CtrlUniqueIdForm.controls['year'].setValue("Yes");
      } else {
        this.CtrlUniqueIdForm.controls['year'].setValue("No");
      }

      this.setValuesToFields(this.CtrluniqueId);
    }
  }

  public loadDropdown(): void {
    this.ctrlLibUniqueIdService.getAllDropDown().subscribe(
      res => {
        this.dropDownValues = res.result;
        this.idPreferenceModuleValues = this.dropDownValues.idPreferenceModule;
      });
  }

  public createForm() {
    this.CtrlUniqueIdForm = this.fb.group({
      organization: new UntypedFormControl('', [Validators.required]),
      preferenceOganization: new UntypedFormControl(''),
      year: new UntypedFormControl('', [Validators.required]),
      preferenceYear: new UntypedFormControl(''),
      preferenceModule: new UntypedFormControl('', [Validators.required]),
      runningSeries: new UntypedFormControl('', [Validators.required]),
    });
  }

  public setValuesToFields(CtrluniqueId: CtrluniqueId) {
    this.CtrlUniqueIdForm.controls['preferenceOganization'].setValue(CtrluniqueId.preferenceOganization);
    this.CtrlUniqueIdForm.controls['preferenceYear'].setValue(CtrluniqueId.preferenceYear);
    this.CtrlUniqueIdForm.controls['preferenceModule'].setValue(CtrluniqueId.preferenceModule);
    this.CtrlUniqueIdForm.controls['runningSeries'].setValue(CtrluniqueId.runningSeries);
  }

  public changeEve(e) {
    if (e.target.value == "No") {
      this.CtrlUniqueIdForm.get('preferenceOganization').clearValidators();
      this.CtrlUniqueIdForm.get('preferenceOganization').updateValueAndValidity();
      this.CtrlUniqueIdForm.controls.preferenceOganization.setValue(null);
      this.disableOrg = true;
    } else {
      this.CtrlUniqueIdForm.get('preferenceOganization').setValidators([Validators.required]);
      this.CtrlUniqueIdForm.get('preferenceOganization').updateValueAndValidity();
      this.disableOrg = false;
    }
  }

  public changeEveYear(e) {
    if (e.target.value == "No") {
      this.CtrlUniqueIdForm.get('preferenceYear').clearValidators();
      this.CtrlUniqueIdForm.get('preferenceYear').updateValueAndValidity();
      this.CtrlUniqueIdForm.controls.preferenceYear.setValue(null);
      this.disableYear = true;
    } else {
      this.CtrlUniqueIdForm.get('preferenceYear').setValidators([Validators.required]);
      this.CtrlUniqueIdForm.get('preferenceYear').updateValueAndValidity();
      this.disableYear = false;
    }
  }
  public cancel() {
    this.router.navigate(["/side-navbar", "ctrl-unique-id-grid"]);
  }
  public preview() {
    this.showSyntax = true
    this.CtrluniqueId = this.CtrlUniqueIdForm.value;
    if (this.CtrluniqueId.preferenceOganization == null && this.CtrluniqueId.preferenceYear != null) {
      this.finalPreview = this.CtrluniqueId.preferenceYear + '/' + this.CtrluniqueId.runningSeries;
    } else if (this.CtrluniqueId.preferenceOganization != null && this.CtrluniqueId.preferenceYear == null) {
      this.finalPreview = this.CtrluniqueId.preferenceOganization + '/' + this.CtrluniqueId.runningSeries;
    } else if (this.CtrluniqueId.preferenceOganization == null && this.CtrluniqueId.preferenceYear == null) {
      this.finalPreview = this.CtrluniqueId.runningSeries;
    } else if (this.CtrluniqueId.preferenceOganization && this.CtrluniqueId.preferenceYear) {
      this.finalPreview = this.CtrluniqueId.preferenceOganization + '/' + this.CtrluniqueId.preferenceYear + '/' + this.CtrluniqueId.runningSeries;
    }

  }

  public moduleChange(eve, tes) {
    this.idPreferenceModuleValues.forEach(element => {
      if (element.preferenceModule == eve) {
        this.preferenceModule = element.moduleValue;
        this.CtrlUniqueIdForm.controls['runningSeries'].setValue(this.preferenceModule);
      }
    });
  }

  public createUID() {
    if (this.CtrlUniqueIdForm.valid) {
      this.btnDisable = true;
      this.CtrluniqueId = this.CtrlUniqueIdForm.value;
      let formValuesCheck = this.CtrluniqueId;
      this.ctrlLibUniqueIdService.CheckCtrluniqueId(formValuesCheck).subscribe(
        res => {
          if (res.result == "ID not Available") {
            this.ewsNotificationService.showErrorNotification("Unique ID already exists");
            this.btnDisable = false;
          } else {
            this.CtrluniqueId = this.CtrlUniqueIdForm.value;
            this.CtrluniqueId.status = "y";
            let formValues = this.CtrluniqueId;
            delete formValues.organization;
            delete formValues.year;
            this.btnDisable = true;
            this.ctrlLibUniqueIdService.createCtrluniqueId(formValues).subscribe(
              (res: any) => {
                this.ewsNotificationService.showNotification("Unique ID is Created");
                this.btnDisable = false;
              },
              err => {
                if (err.status == 500) {
                  this.ewsNotificationService.showErrorNotification("Unique ID for the module already exists");
                  this.btnDisable = false;
                }
              },
              () => {
                this.router.navigate(["/side-navbar", "ctrl-unique-id-grid"]);
              }
            );
          }
        }
      );
    }
    else {
      this.CtrlUniqueIdForm.markAllAsTouched();
    }
  }

  public updateUID() {
    this.showUpdateConfirmationDialog = true;
  }

  public updateUIDconfirm() {
    if (this.CtrlUniqueIdForm.valid) {
      this.btnDisable = true;
      this.CtrluniqueId = this.CtrlUniqueIdForm.value;
      let formValuesCheck = this.CtrluniqueId;
      this.ctrlLibUniqueIdService.CheckCtrluniqueId(formValuesCheck).subscribe(
        res => {
          if (res.result == "ID not Available") {
            this.ewsNotificationService.showErrorNotification("Unique ID already exists");
            this.btnDisable = false;
          } else {
            this.CtrluniqueId = this.CtrlUniqueIdForm.value;
            this.CtrluniqueId.status = "y";
            let formValues = this.CtrluniqueId;
            delete formValues.organization;
            delete formValues.year;
            formValues.seriesId = this.seriesId;
            this.btnDisable = true;
            this.ctrlLibUniqueIdService.modifyCtrluniqueId(formValues).subscribe(
              res => {
                this.ewsNotificationService.showNotification("Unique ID is updated");
                this.btnDisable = false;
              },
              err => {
                if (err.status == 500) {
                  this.ewsNotificationService.showErrorNotification("Unique ID for the module already exists");
                  this.btnDisable = false;
                }
              },
              () => {
                this.router.navigate(["/side-navbar", "ctrl-unique-id-grid"]);
              }
            );
          }
        }
      );
    }
    else {
      this.CtrlUniqueIdForm.markAllAsTouched();
    }
  }

  public closeUpdateConfirmationDialog() {
    this.showUpdateConfirmationDialog = false;
  }

  public updateConfirmationDialogAction(action) {
    if (action == "yes") {
      this.updateUIDconfirm();
    }
    this.closeUpdateConfirmationDialog();
  }
  public onChange() {
    this.CtrluniqueId = this.CtrlUniqueIdForm.value;
    let formValues = this.CtrluniqueId;
    this.ctrlLibUniqueIdService.CheckCtrluniqueId(formValues).subscribe(
      res => {
        if (res.result == "ID not Available") {
          this.ewsNotificationService.showErrorNotification("Unique ID already exists");
        }
      }
    );
  }
  public hasWritePermission() {
    let roles = ["ROLE_ERM_UNIQUE_ID_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }
}