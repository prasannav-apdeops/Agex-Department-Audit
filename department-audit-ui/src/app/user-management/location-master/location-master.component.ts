import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { LocationMaster } from '../models/Organization';
import { OrganizationService } from '../services/organization.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-location-master',
  templateUrl: './location-master.component.html',
  styleUrls: ['./location-master.component.scss']
})
export class LocationMasterComponent implements OnInit {
  public locationCreateForm: UntypedFormGroup;
  // public department: Department;
  public location: LocationMaster;
  public title: string = 'master.common.location.create'
  public editable: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public routerSubscription: Subscription;
  public locationId: any;
  public locationList = [];
  public customError: string;
  public btnDisable: boolean = false;
  public locationUniqueName = [];
  public countryDetailList: any = [];
  public hasWriteAccess: boolean = false;

  constructor(private fb: UntypedFormBuilder,
    private orgService: OrganizationService,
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
    this.loadCountryDetails();
    this.createForm();
    this.getAllLocationDetails();
    this.hasWritePermission()
    if (this.editable) {
      this.title = 'master.common.location.edit';
    } else if (this.viewPage) {
      this.title = 'master.common.location.view'
    }
    if (this.editable || this.viewPage) {
      this.location = this.orgService.location;
      this.locationId = this.location.locationId
      this.setValuesToFields(this.location);
    }
  }

  public getAllLocationDetails() {
    this.orgService.getAllLocation().subscribe(res => {
      const location = res.result;
      location.forEach((element: any) => {
        if (element.activeFlag == 'Y') {
          this.locationList.push(element.locationName);
        }
      });
    }
    );
  }

  public duplicateCheck(eve: any) {
    if (!this.locationList.includes(eve.target.value?.trim())) {
      this.btnDisable = false;
    } else {
      this.customError = this.ewsNotificationService.getLangVal('master.common.location.already.exists');
      this.btnDisable = true;
    }

  }

  public createForm() {
    this.locationCreateForm = this.fb.group({
      locationName: new UntypedFormControl(null, Validators.required),
      countryName: new UntypedFormControl(null, Validators.required),
      remarks: new UntypedFormControl(null, Validators.required),
    });
  }
  public loadCountryDetails(): void {
    this.orgService.getAllFilterdCountry().subscribe((response: any) => {
      this.countryDetailList = response.result;
    })
  }
  public setValuesToFields(location: LocationMaster) {
    this.locationCreateForm.controls['locationName'].setValue(location.locationName);
    this.locationCreateForm.controls['countryName'].setValue(parseInt(location.countryId));
    this.locationCreateForm.controls['remarks'].setValue(location.remarks);
  }

  public editDepartment() {
    this.editable = true;
    this.viewPage = false;
  }

  public cancel() {
    this.router.navigate(["/side-navbar", "location-grid"]);
  }

  public viewGrid() {
    this.router.navigate(["/side-navbar", "location-grid"]);
  }

  public createLocation(val: any): void {
    if (this.locationCreateForm.valid) {
      let countryId = this.locationCreateForm.get('countryName')?.value;
      let filterCountry = this.countryDetailList.filter((x: any) => x.countryId == countryId);
      const json = {
        locationName: this.locationCreateForm.value.locationName.trim(),
        countryId: filterCountry[0].countryId,
        countryName: filterCountry[0].countryName,
        remarks: this.locationCreateForm.value.remarks.trim(),
      }
      if (val == 'save') {
        this.btnDisable = true;
        this.orgService.createLocationMaster(json).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "location-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.common.location.msg.created'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.common.location.msg.error'));
          },
          () => {

          }
        );
      } else {
        this.location.locationId = this.locationId;
        this.btnDisable = true;
        const finalJson = {
          locationName: this.locationCreateForm.value.locationName,
          locationId: this.location.locationId,
          countryId: this.location.countryId,
          countryName: this.locationCreateForm.value.countryName,
          remarks: this.locationCreateForm.value.remarks.trim(),
        }
        this.orgService.updateLocation(finalJson).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "location-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.common.location.msg.updated'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.common.location.msg.error'));
          },
          () => {

          }
        );
      }
    }
    else {
      this.locationCreateForm.markAllAsTouched();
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
    let roles = ["ROLE_LOCATION_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

}
