import { Component, OnInit, ViewChild, HostListener } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Organization } from '../model/organization';
import { MasterService } from '../service/master.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-create-edit-organization',
  templateUrl: './create-edit-organization.component.html',
  styleUrls: ['./create-edit-organization.component.scss']
})
export class CreateEditOrganizationComponent implements OnInit {

  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public orgCreateForm: UntypedFormGroup;
  public organization: Organization;
  public title: string = "master.common.organization.create";
  public editable: boolean = false;
  public viewPage: boolean = false;
  public routerSubscription: Subscription;
  public organizationId: any;
  public organizationName: any;
  public customError: string;
  public showCustomError: boolean = false;
  public hasWriteAccess: boolean = false;
  public OrgList: any;
  public isCreateEditBtn = false;
  public countryDetails: any;
  public address1maxlength = 18000;
  public address2maxlength = 18000;
  public address3maxlength = 18000;
  constructor(private fb: UntypedFormBuilder,
    private masterService: MasterService,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute,
    private router: Router) {
    this.routerSubscription = this.activatedRoute.queryParams.subscribe(params => {
      this.editable = params["editable"] ? JSON.parse(params["editable"]) : false;
      this.viewPage = params["viewPage"] ? JSON.parse(params["viewPage"]) : false;
    });
  }

  ngOnInit(): void {
    this.hasWritePermission();
    this.getAllOrganization();
    this.createForm();
    this.loadCountryDetails();
    if (this.editable || this.viewPage) {
      this.organization = this.masterService.organization;
      this.organizationId = this.organization.organizationId;
      this.organizationName = this.organization.organizationName;
      this.setValuesToFields(this.organization);
    }
    if (this.viewPage) {
      this.title = "View Organization";
    } else if (this.editable) {
      this.title = "Edit Organization";
    }
  }

  public changeOrganization(): void {
    let trimValue = this.orgCreateForm.value
    this.orgCreateForm.patchValue({
      organizationName: trimValue.organizationName?.trim()
    })
    this.duplicateCheck(this.orgCreateForm)
  }



  public createForm(): void {
    this.orgCreateForm = this.fb.group({
      organizationName: new UntypedFormControl(null, Validators.required),
      addressOne: new UntypedFormControl(null, Validators.required),
      addressTwo: new UntypedFormControl(null),
      addressThree: new UntypedFormControl(null),
      orgCity: new UntypedFormControl(null),
      orgState: new UntypedFormControl(null),
      orgCountry: new UntypedFormControl(null),
      orgZipCode: new UntypedFormControl(null),
    });
  }

  public setValuesToFields(organization: Organization): void {
    this.orgCreateForm.controls['organizationName'].setValue(organization.organizationName);
    this.orgCreateForm.controls['addressOne'].setValue(organization.addressOne == undefined ? '' : organization.addressOne);
    this.orgCreateForm.controls['addressTwo'].setValue(organization.addressTwo == undefined ? '' : organization.addressTwo);
    this.orgCreateForm.controls['addressThree'].setValue(organization.addressThree == undefined ? '' : organization.addressThree);
    this.orgCreateForm.controls['orgCity'].setValue(organization.orgCity);
    this.orgCreateForm.controls['orgState'].setValue(organization.orgState);
    this.orgCreateForm.controls['orgCountry'].setValue(organization.orgCountry);
    this.orgCreateForm.controls['orgZipCode'].setValue(organization.orgZipCode);
  }

  public editControl(): void {
    this.editable = true;
    this.viewPage = false;
    this.title = "Edit Organization";
  }

  public getAllOrganization(): void {
    this.masterService.getAllOrganizations().subscribe(
      (res: any) => {
        this.OrgList = res.result.filter((resFilter: any) => resFilter.deleteFlag != 'D');
      }
    );
  }
  public loadCountryDetails(): void {
    this.masterService.countryDropdown().subscribe((response: any) => {
      this.countryDetails = response.result;

    })
  }

  public cancel(): void {
    this.router.navigate(["/side-navbar", "view-organization-grid"]);
  }

  public viewGrid(): void {
    this.router.navigate(["/side-navbar", "view-organization-grid"]);
  }

  public duplicateCheck(eve: any): void {
    if (this.OrgList?.length > 0) {
      const userExists = this.OrgList.some((user: any) => user.organizationName == (eve.target?.value === undefined ? eve.value.organizationName : eve.target.value) && user.activeFlag == 'Y');
      if (userExists) {
        this.showCustomError = true;
        this.customError = this.ewsNotificationService.getLangVal('master.risk.organization.already.exists');
      } else {
        this.showCustomError = false;
      }
    }
  }
  public createOrganization(val: any): void {
    if (this.orgCreateForm.valid && !this.showCustomError) {
      this.organization = this.orgCreateForm.value;
      this.isCreateEditBtn = true;
      if (val == 'save') {
        this.masterService.createOrganization(this.organization).subscribe(
          (res: any) => {
            this.organizationId = res.result.organizationId;
            this.organizationName = res.result.organizationName;
            this.isCreateEditBtn = false;
            this.viewPage = true;
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.organization.created'));
            this.router.navigate(["/side-navbar", "view-organization-grid"]);
          },
          err => {
            this.isCreateEditBtn = false;
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.organization.created.errord'));
          }
        );
      } else {
        this.organization.organizationId = this.organizationId;
        this.masterService.updateOrganization(this.organization).subscribe(
          (res: any) => {
            this.isCreateEditBtn = false;
            this.router.navigate(["/side-navbar", "view-organization-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.organization.updated'));
          },
          err => {
            this.isCreateEditBtn = false;
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.organization.updated.errord'));
          }
        );
      }
    }
    else {
      this.orgCreateForm.markAllAsTouched();
    }
  }

  public hasWritePermission(): void {
    let roles = ["ROLE_ORG_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

}
