import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CountryMaster } from '../models/Organization';
import { OrganizationService } from '../services/organization.service';
import { UserGroupService } from "../services/user-group.service";
import { JwtTokenService } from '../../services/jwt-token.service';

@Component({
  selector: 'grc-country-master',
  templateUrl: './country-master.component.html',
  styleUrls: ['./country-master.component.scss']
})
export class CountryMasterComponent implements OnInit {

  public countryCreateForm: UntypedFormGroup;
  // public department: Department;
  public country: CountryMaster;
  public title: string = "master.common.country.create";
  public editable: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public routerSubscription: Subscription;
  public countryId: any;
  public countryList = []
  public customError: string;
  public btnDisable: boolean = false;
  public orgList: any;
  public hasWriteAccess: boolean = false;

  constructor(private fb: UntypedFormBuilder,
    private orgService: OrganizationService,
    private userGroupService: UserGroupService,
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
    this.loadOrganizationList();
    this.getAllCountryDetails();
    this.hasWritePermission();
    if (this.editable) {
      this.title = "master.common.country.edit";
    } else if (this.viewPage) {
      this.title = "master.common.country.view";
    }
    if (this.editable || this.viewPage) {
      this.country = this.orgService.country;
      console.log('this.country', this.country)
      this.countryId = this.country.countryId
      this.setValuesToFields(this.country);
    }
  }

  public loadOrganizationList() {
    this.userGroupService.getOrganizationList().subscribe(res => {
      this.orgList = res.result;
      console.log(this.orgList)
    });
  }

  public getAllCountryDetails() {
    this.orgService.getAllCountry().subscribe(res => {
      const location = res.result;
      location.forEach((element: any) => {
        if (element.activeFlag == 'Y') {
          this.countryList.push(element.countryName);
        }
      });
    }
    );
  }

  public duplicateCheck(eve: any) {
    if (!this.countryList.includes(eve.target.value?.trim())) {
      this.btnDisable = false;
    } else {
      this.customError = "Country Already exists"
      this.btnDisable = true;
    }

  }

  public createForm() {
    this.countryCreateForm = this.fb.group({
      countryName: new UntypedFormControl(null, Validators.required),
      organizationName: new UntypedFormControl(null, Validators.required),
      remarks: new UntypedFormControl(null, Validators.required),
    });
  }

  public setValuesToFields(country: CountryMaster) {
    this.countryCreateForm.controls['countryName'].setValue(country.countryName);
    this.countryCreateForm.controls['organizationName'].setValue(country.organizationName);
    this.countryCreateForm.controls['remarks'].setValue(country.remarks);
  }

  public editDepartment() {
    this.editable = true;
    this.viewPage = false;
  }

  public cancel() {
    this.router.navigate(["/side-navbar", "country-grid"]);
  }

  public viewGrid() {
    this.router.navigate(["/side-navbar", "country-grid"]);
  }

  public createDepartment(val) {
    if (this.countryCreateForm.valid) {
      console.log('this.countryCreateForm', this.countryCreateForm)
      const json = {
        countryName: this.countryCreateForm.value.countryName.trim(),
        organizationName: this.countryCreateForm.value.organizationName,
        organizationId: this.countryCreateForm.value.organizationName,
        remarks: this.countryCreateForm.value.remarks
      }
      if (val == 'save') {
        this.btnDisable = true;
        this.orgService.createCountry(json).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "country-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.common.country.msg.create'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.common.country.error.create'));
          },
          () => {

          }
        );
      } else {
        this.country.countryId = this.countryId;
        this.btnDisable = true;
        const finalJson = {
          countryName: this.countryCreateForm.value.countryName,
          countryId: this.countryId,
          organizationName: this.countryCreateForm.value.organizationName,
          organizationId: this.countryCreateForm.value.organizationName,
          remarks: this.countryCreateForm.value.remarks
        }
        this.orgService.updateCountry(finalJson).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "country-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.common.country.msg.updated'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.common.country.error.updated'));
          },
          () => {

          }
        );
      }
    }
    else {
      this.countryCreateForm.markAllAsTouched();
    }
  }

  letterOnly(event): Boolean {
    const charCode = (event.which) ? event.which : event.keyCode;
    if ((charCode < 65 || charCode > 90) && (charCode < 97 || charCode > 122)) {
      return false;
    }
    return true;
  }

  public hasWritePermission() {
    let roles = ["ROLE_COUNTRY_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

}

