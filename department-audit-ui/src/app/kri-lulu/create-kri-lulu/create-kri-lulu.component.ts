import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Kri } from '../models/risk-monitoring';
import { RiskMonitorService } from '../services/risk-monitor.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-create-kri-lulu',
  templateUrl: './create-kri-lulu.component.html',
  styleUrls: ['./create-kri-lulu.component.scss']
})
export class CreateKriLuluComponent implements OnInit {

  public kriCreationForm: UntypedFormGroup;
  public dropDownValues: any;
  public kri: Kri;
  public kriNatureValues: any;
  public riskIndicatorTypeValues: any;
  public enterpriseKiValues: any;
  public editable: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public title: string = "itrisk.management.risk.monitoring.createdKRI";
  public routerSubscription: Subscription;
  public isDisabled = true;
  public kriIdforEdit: any;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;
  public enterpriseKiChecked: boolean = false;
  
  constructor(private fb: UntypedFormBuilder,
    private riskMonitorService: RiskMonitorService,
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
    this.loadDropdown();
    if (this.editable) {
      this.title = "itrisk.management.risk.monitoring.editKRI";
    } else if (this.viewPage) {
      this.title = "itrisk.management.risk.monitoring.viewKRI";
    }
    if (this.editable || this.viewPage) {
      this.kri = this.riskMonitorService.kri;
      this.kriIdforEdit = this.kri.kriId;
      this.setValuesToFields(this.kri);
    }
  }

  public loadDropdown(): void {
    this.riskMonitorService.getAllDropDownValues().subscribe(
      res => {
        this.dropDownValues = res.result;
        this.kriNatureValues = this.dropDownValues.kriNature;
        this.riskIndicatorTypeValues = this.dropDownValues.riskIndicatorType;
        this.enterpriseKiValues = this.dropDownValues.enterpriseKi;
      });
  }

  public createForm() {
    this.kriCreationForm = this.fb.group({
      // kriId: new FormControl(),
      kriName: new UntypedFormControl(null, Validators.required),
      kriDesc: new UntypedFormControl(null, Validators.required),
      natureOfKri: new UntypedFormControl(null),
      riskIndicatorType: new UntypedFormControl(null, Validators.required),
      enterpriseKi: new UntypedFormControl(null),
    });
  }
  public setValuesToFields(kri: Kri) {
    // this.kriCreationForm.controls['kriId'].setValue(kri.kriId);
    this.kriCreationForm.controls['kriName'].setValue(kri.kriName);
    this.kriCreationForm.controls['kriDesc'].setValue(kri.kriDesc);
    this.kriCreationForm.controls['natureOfKri'].setValue(kri.natureOfKri);
    this.kriCreationForm.controls['riskIndicatorType'].setValue(kri.riskIndicatorType);
    this.kriCreationForm.controls['enterpriseKi'].setValue(kri.enterpriseKi);
  }

  public onChange(value: any): void {
    console.log(`valueChange ${value}`);
    if(value) {
      this.kriCreationForm.controls['enterpriseKi'].setValue('Yes');
      console.log(this.kriCreationForm.controls['enterpriseKi'].value);
    } else if(!value) {
      this.kriCreationForm.controls['enterpriseKi'].setValue('No');
      console.log(this.kriCreationForm.controls['enterpriseKi'].value);
    }
  }

  public createKri() {
    if (this.kriCreationForm.valid) {
      this.kri = this.kriCreationForm.value;
      this.btnDisable = true;
      this.riskMonitorService.createKri(this.kri).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.monitoring.KRI.created.success.msg'));
          this.viewPage = true;
          this.btnDisable = false;
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.monitoring.KRI.created.error.msg'));
        },
        () => {
          this.router.navigate(["/side-navbar", "kri"]);
        }
      );
    }
    else {
      this.kriCreationForm.markAllAsTouched();
    }
  }
  public updateKri() {
    if (this.kriCreationForm.valid) {
      this.kri = this.kriCreationForm.value;
      this.kri.kriId = this.kriIdforEdit;
      this.btnDisable = true;
      this.riskMonitorService.updateKri(this.kri).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.monitoring.KRI.updated.success.msg'));
          this.viewGrid();
          this.btnDisable = false;
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.monitoring.KRI.updated.error.msg'));
        },
        () => { }
      );
    } else {
      this.kriCreationForm.markAllAsTouched();
    }
  }
  public editRisk() {
    if(this.kriCreationForm.controls['enterpriseKi'].value == 'Yes') {
      this.enterpriseKiChecked = true;
    } else if(this.kriCreationForm.controls['enterpriseKi'].value == 'No') {
      this.enterpriseKiChecked = false;
    }
    this.onChange(this.enterpriseKiChecked);
    this.editable = true;
    this.viewPage = false;
    this.title = "itrisk.management.risk.monitoring.editKRI";
  }
  public cancel() {
    this.router.navigate(["/side-navbar", "kri"]);
  }

  public viewGrid() {
    this.router.navigate(["/side-navbar", "kri"]);
  }

  public hasWritePermission() {
    let roles = ["ROLE_CKRI_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

}
