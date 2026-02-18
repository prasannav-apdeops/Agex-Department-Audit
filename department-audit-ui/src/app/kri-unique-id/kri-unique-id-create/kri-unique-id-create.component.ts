import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { KriUniqueIdServiceService } from '../services/kri-unique-id-service.service';
import { KriuniqueId } from '../models/kriUniqueId';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { JwtTokenService } from '../../services/jwt-token.service';

@Component({
  selector: 'grc-kri-unique-id-create',
  templateUrl: './kri-unique-id-create.component.html',
  styleUrls: ['./kri-unique-id-create.component.scss']
})
export class KriUniqueIdCreateComponent implements OnInit {
  public KriUniqueIdForm: UntypedFormGroup;
  public KriuniqueId: KriuniqueId;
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
    private kriUniqueIdServiceService: KriUniqueIdServiceService,) {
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
      this.KriuniqueId = this.kriUniqueIdServiceService.KriuniqueId;
      this.seriesId = this.KriuniqueId.seriesId;
      let year = this.KriuniqueId.preferenceYear
      let org = this.KriuniqueId.preferenceOganization
      if (org) {
        this.KriUniqueIdForm.controls['organization'].setValue("Yes");
      } else {
        this.KriUniqueIdForm.controls['organization'].setValue("No");
      }

      if (year) {
        this.KriUniqueIdForm.controls['year'].setValue("Yes");
      } else {
        this.KriUniqueIdForm.controls['year'].setValue("No");
      }

      this.setValuesToFields(this.KriuniqueId);
    }
  }

  public loadDropdown(): void {
    this.kriUniqueIdServiceService.getAllDropDown().subscribe(
      res => {
        this.dropDownValues = res.result;
        this.idPreferenceModuleValues = this.dropDownValues.idPreferenceModule;
      });
  }

  public createForm() {
    this.KriUniqueIdForm = this.fb.group({
      organization: new UntypedFormControl('', [Validators.required]),
      preferenceOganization: new UntypedFormControl(''),
      year: new UntypedFormControl('', [Validators.required]),
      preferenceYear: new UntypedFormControl(''),
      preferenceModule: new UntypedFormControl('', [Validators.required]),
      runningSeries: new UntypedFormControl('', [Validators.required]),
    });
  }

  public setValuesToFields(KriuniqueId: KriuniqueId) {
    this.KriUniqueIdForm.controls['preferenceOganization'].setValue(KriuniqueId.preferenceOganization);
    this.KriUniqueIdForm.controls['preferenceYear'].setValue(KriuniqueId.preferenceYear);
    this.KriUniqueIdForm.controls['preferenceModule'].setValue(KriuniqueId.preferenceModule);
    this.KriUniqueIdForm.controls['runningSeries'].setValue(KriuniqueId.runningSeries);
  }

  public changeEve(e) {
    if (e.target.value == "No") {
      this.KriUniqueIdForm.get('preferenceOganization').clearValidators();
      this.KriUniqueIdForm.get('preferenceOganization').updateValueAndValidity();
      this.KriUniqueIdForm.controls.preferenceOganization.setValue(null);
      this.disableOrg = true;
    } else {
      this.KriUniqueIdForm.get('preferenceOganization').setValidators([Validators.required]);
      this.KriUniqueIdForm.get('preferenceOganization').updateValueAndValidity();
      this.disableOrg = false;
    }
  }

  public changeEveYear(e) {
    if (e.target.value == "No") {
      this.KriUniqueIdForm.get('preferenceYear').clearValidators();
      this.KriUniqueIdForm.get('preferenceYear').updateValueAndValidity();
      this.KriUniqueIdForm.controls.preferenceYear.setValue(null);
      this.disableYear = true;
    } else {
      this.KriUniqueIdForm.get('preferenceYear').setValidators([Validators.required]);
      this.KriUniqueIdForm.get('preferenceYear').updateValueAndValidity();
      this.disableYear = false;
    }
  }
  public cancel() {
    this.router.navigate(["/side-navbar", "kri-unique-id-grid"]);
  }
  public preview() {
    this.showSyntax = true
    this.KriuniqueId = this.KriUniqueIdForm.value;
    if (this.KriuniqueId.preferenceOganization == null && this.KriuniqueId.preferenceYear != null) {
      this.finalPreview = this.KriuniqueId.preferenceYear + '/' + this.KriuniqueId.runningSeries;
    } else if (this.KriuniqueId.preferenceOganization != null && this.KriuniqueId.preferenceYear == null) {
      this.finalPreview = this.KriuniqueId.preferenceOganization + '/' + this.KriuniqueId.runningSeries;
    } else if (this.KriuniqueId.preferenceOganization == null && this.KriuniqueId.preferenceYear == null) {
      this.finalPreview = this.KriuniqueId.runningSeries;
    } else if (this.KriuniqueId.preferenceOganization && this.KriuniqueId.preferenceYear) {
      this.finalPreview = this.KriuniqueId.preferenceOganization + '/' + this.KriuniqueId.preferenceYear + '/' + this.KriuniqueId.runningSeries;
    }

  }

  public moduleChange(eve, tes) {
    this.idPreferenceModuleValues.forEach(element => {
      if (element.preferenceModule == eve) {
        this.preferenceModule = element.moduleValue;
        this.KriUniqueIdForm.controls['runningSeries'].setValue(this.preferenceModule);
      }
    });
  }

  public createUID() {
    if (this.KriUniqueIdForm.valid) {
      this.KriuniqueId = this.KriUniqueIdForm.value;
      let formValuesCheck = this.KriuniqueId;
      this.btnDisable = true;
      this.kriUniqueIdServiceService.CheckKriuniqueId(formValuesCheck).subscribe(
        res => {
          if (res.result == "ID not Available") {
            this.ewsNotificationService.showErrorNotification("Unique ID already exists");
            this.btnDisable = false;
          } else {
            this.KriuniqueId = this.KriUniqueIdForm.value;
            this.KriuniqueId.status = "y";
            let formValues = this.KriuniqueId;
            delete formValues.organization;
            delete formValues.year;
            //if (val == 'save') {
            this.btnDisable = true;
            this.kriUniqueIdServiceService.createKriuniqueId(formValues).subscribe(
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
                this.router.navigate(["/side-navbar", "kri-unique-id-grid"]);
              }
            );
          }
        }
      );
    }
    else {
      this.KriUniqueIdForm.markAllAsTouched();
    }
  }

  public updateUID() {
    this.showUpdateConfirmationDialog = true;
  }

  public updateUIDconfirm() {
    if (this.KriUniqueIdForm.valid) {
      this.KriuniqueId = this.KriUniqueIdForm.value;
      let formValuesCheck = this.KriuniqueId;
      this.btnDisable = true;
      this.kriUniqueIdServiceService.CheckKriuniqueId(formValuesCheck).subscribe(
        res => {
          if (res.result == "ID not Available") {
            this.ewsNotificationService.showErrorNotification("Unique ID already exists");
            this.btnDisable = false;
          } else {
            this.KriuniqueId = this.KriUniqueIdForm.value;
            this.KriuniqueId.status = "y";
            let formValues = this.KriuniqueId;
            delete formValues.organization;
            delete formValues.year;
            formValues.seriesId = this.seriesId;
            this.btnDisable = true;
            this.kriUniqueIdServiceService.modifyKriuniqueId(formValues).subscribe(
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
                this.router.navigate(["/side-navbar", "kri-unique-id-grid"]);
              }
            );
          }
        }
      );
    }
    else {
      this.KriUniqueIdForm.markAllAsTouched();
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
    this.KriuniqueId = this.KriUniqueIdForm.value;
    let formValues = this.KriuniqueId;
    this.kriUniqueIdServiceService.CheckKriuniqueId(formValues).subscribe(
      res => {
        if (res.result == "ID not Available") {
          this.ewsNotificationService.showErrorNotification("Unique ID already exists");
        }
      }
    );
  }
  public hasWritePermission() {
    let roles = ["ROLE_UID_R_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }
}