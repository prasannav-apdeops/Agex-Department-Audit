import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ErmUniqueIdService } from '../services/erm-unique-id.service';
import { ERMuniqueId } from '../model/erm';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { JwtTokenService } from 'src/app/services/jwt-token.service';


@Component({
  selector: 'grc-erm-unique-id-create',
  templateUrl: './erm-unique-id-create.component.html',
  styleUrls: ['./erm-unique-id-create.component.scss']
})
export class ErmUniqueIdCreateComponent implements OnInit {
  public ERMRiskUniqueIdForm: UntypedFormGroup;
  public ERMuniqueId: ERMuniqueId;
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
    private ermUniqueIdService: ErmUniqueIdService,) {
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
      this.ERMuniqueId = this.ermUniqueIdService.ERMuniqueId;
      this.seriesId = this.ERMuniqueId.seriesId;
      let year = this.ERMuniqueId.preferenceYear
      let org = this.ERMuniqueId.preferenceOganization
      if (org) {
        this.ERMRiskUniqueIdForm.controls['organization'].setValue("Yes");
      } else {
        this.ERMRiskUniqueIdForm.controls['organization'].setValue("No");
      }

      if (year) {
        this.ERMRiskUniqueIdForm.controls['year'].setValue("Yes");
      } else {
        this.ERMRiskUniqueIdForm.controls['year'].setValue("No");
      }

      this.setValuesToFields(this.ERMuniqueId);
    }
  }

  public loadDropdown(): void {
    this.ermUniqueIdService.getAllDropDown().subscribe(
      res => {
        this.dropDownValues = res.result;
        this.idPreferenceModuleValues = this.dropDownValues.idPreferenceModule;
      });
  }

  public createForm() {
    this.ERMRiskUniqueIdForm = this.fb.group({
      organization: new UntypedFormControl('', [Validators.required]),
      preferenceOganization: new UntypedFormControl(''),
      year: new UntypedFormControl('', [Validators.required]),
      preferenceYear: new UntypedFormControl(''),
      preferenceModule: new UntypedFormControl('', [Validators.required]),
      runningSeries: new UntypedFormControl('', [Validators.required]),
    });
  }

  public setValuesToFields(ERMuniqueId: ERMuniqueId) {
    this.ERMRiskUniqueIdForm.controls['preferenceOganization'].setValue(ERMuniqueId.preferenceOganization);
    this.ERMRiskUniqueIdForm.controls['preferenceYear'].setValue(ERMuniqueId.preferenceYear);
    this.ERMRiskUniqueIdForm.controls['preferenceModule'].setValue(ERMuniqueId.preferenceModule);
    this.ERMRiskUniqueIdForm.controls['runningSeries'].setValue(ERMuniqueId.runningSeries);
  }

  public changeEve(e) {
    if (e.target.value == "No") {
      this.ERMRiskUniqueIdForm.get('preferenceOganization').clearValidators();
      this.ERMRiskUniqueIdForm.get('preferenceOganization').updateValueAndValidity();
      this.ERMRiskUniqueIdForm.controls.preferenceOganization.setValue(null);
      this.disableOrg = true;
    } else {
      this.ERMRiskUniqueIdForm.get('preferenceOganization').setValidators([Validators.required]);
      this.ERMRiskUniqueIdForm.get('preferenceOganization').updateValueAndValidity();
      this.disableOrg = false;
    }
  }

  public changeEveYear(e) {
    if (e.target.value == "No") {
      this.ERMRiskUniqueIdForm.get('preferenceYear').clearValidators();
      this.ERMRiskUniqueIdForm.get('preferenceYear').updateValueAndValidity();
      this.ERMRiskUniqueIdForm.controls.preferenceYear.setValue(null);
      this.disableYear = true;
    } else {
      this.ERMRiskUniqueIdForm.get('preferenceYear').setValidators([Validators.required]);
      this.ERMRiskUniqueIdForm.get('preferenceYear').updateValueAndValidity();
      this.disableYear = false;
    }
  }
  public cancel() {
    this.router.navigate(["/side-navbar", "erm-unique-id-grid"]);
  }
  public preview() {
    this.showSyntax = true
    this.ERMuniqueId = this.ERMRiskUniqueIdForm.value;
    if (this.ERMuniqueId.preferenceOganization == null && this.ERMuniqueId.preferenceYear != null) {
      this.finalPreview = this.ERMuniqueId.preferenceYear + '/' + this.ERMuniqueId.runningSeries;
    } else if (this.ERMuniqueId.preferenceOganization != null && this.ERMuniqueId.preferenceYear == null) {
      this.finalPreview = this.ERMuniqueId.preferenceOganization + '/' + this.ERMuniqueId.runningSeries;
    } else if (this.ERMuniqueId.preferenceOganization == null && this.ERMuniqueId.preferenceYear == null) {
      this.finalPreview = this.ERMuniqueId.runningSeries;
    } else if (this.ERMuniqueId.preferenceOganization && this.ERMuniqueId.preferenceYear) {
      this.finalPreview = this.ERMuniqueId.preferenceOganization + '/' + this.ERMuniqueId.preferenceYear + '/' + this.ERMuniqueId.runningSeries;
    }

  }

  public moduleChange(eve, tes) {
    this.idPreferenceModuleValues.forEach(element => {
      if (element.preferenceModule == eve) {
        this.preferenceModule = element.moduleValue;
        this.ERMRiskUniqueIdForm.controls['runningSeries'].setValue(this.preferenceModule);
      }
    });
  }

  public createUID() {
    if (this.ERMRiskUniqueIdForm.valid) {
      this.btnDisable = true;
      this.ERMuniqueId = this.ERMRiskUniqueIdForm.value;
      let formValuesCheck = this.ERMuniqueId;
      this.ermUniqueIdService.CheckERMRiskuniqueId(formValuesCheck).subscribe(
        res => {
          if (res.result == "ID not Available") {
            this.ewsNotificationService.showErrorNotification("Unique ID already exists");
            this.btnDisable = false;
          } else {
            this.btnDisable = true;
            this.ERMuniqueId = this.ERMRiskUniqueIdForm.value;
            this.ERMuniqueId.status = "Y";
            let formValues = this.ERMuniqueId;
            delete formValues.organization;
            delete formValues.year;
            //if (val == 'save') {
            this.ermUniqueIdService.createERMRiskuniqueId(formValues).subscribe(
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
                this.router.navigate(["/side-navbar", "erm-unique-id-grid"]);
              }
            );
          }
        }
      );
    } else {
      this.ERMRiskUniqueIdForm.markAllAsTouched();
    }
  }

  public updateUID() {
    this.showUpdateConfirmationDialog = true;
  }

  public updateUIDconfirm() {
    if (this.ERMRiskUniqueIdForm.valid) {
      this.ERMuniqueId = this.ERMRiskUniqueIdForm.value;
      let formValuesCheck = this.ERMuniqueId;
      this.btnDisable = true;
      this.ermUniqueIdService.CheckERMRiskuniqueId(formValuesCheck).subscribe(
        res => {
          if (res.result == "ID not Available") {
            this.ewsNotificationService.showErrorNotification("Unique ID already exists");
            this.btnDisable = false;
          } else {
            this.ERMuniqueId = this.ERMRiskUniqueIdForm.value;
            this.ERMuniqueId.status = "Y";
            let formValues = this.ERMuniqueId;
            delete formValues.organization;
            delete formValues.year;
            formValues.seriesId = this.seriesId;
            this.btnDisable = true;
            this.ermUniqueIdService.modifyERMRiskuniqueId(formValues).subscribe(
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
                this.router.navigate(["/side-navbar", "erm-unique-id-grid"]);
              }
            );
          }
        }
      );
    } else {
      this.ERMRiskUniqueIdForm.markAllAsTouched();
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
    this.ERMuniqueId = this.ERMRiskUniqueIdForm.value;
    let formValues = this.ERMuniqueId;
    this.ermUniqueIdService.CheckERMRiskuniqueId(formValues).subscribe(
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




