import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuditorProfile } from '../models/master';
import { MasterManagementService } from '../service/master-management.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';

@Component({
  selector: 'grc-audit-profile-create',
  templateUrl: './audit-profile-create.component.html',
  styleUrls: ['./audit-profile-create.component.scss']
})
export class AuditProfileCreateComponent {

  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public auditorForm: UntypedFormGroup;
  public auditorProfile: AuditorProfile;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public title: string = "admo.audit.Create.Auditor";
  public routerSubscription: Subscription;
  public isDisabled = true;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;
  public gridData: any[];
  public loading: boolean = true;
  public minGridHeight = "250px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public customError: string;
  public showCustomError: boolean = false;
  public editable: boolean = false;
  public auditorIdForEdit: any


  constructor(private fb: UntypedFormBuilder,
    private masterService: MasterManagementService,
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
    this.createForm();
    this.getAllAuditorDetails();
    this.hasWritePermission();
    if (this.editable) {
      this.title = "admo.audit.Edit.Auditor";
    } else if (this.viewPage) {
      this.title = "admo.audit.View.Auditor";
    }
    if (this.editable || this.viewPage) {
      this.auditorProfile = this.masterService.AuditorProfile;
      this.auditorIdForEdit = this.auditorProfile.id
      this.setValuesToFields(this.auditorProfile);
    }
  }


  public hasWritePermission() {
    let roles = ["ADMO_ROLE_AP_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public createForm() {
    this.auditorForm = this.fb.group({
      auditorName: new UntypedFormControl(null, Validators.required),
      designation: new UntypedFormControl(null, Validators.required),
      yearsOfExperience: new UntypedFormControl(null, Validators.required),
      auditorEmail: new UntypedFormControl(null, Validators.required),
      professionQualification: new UntypedFormControl(null, Validators.required),
      functionAndSpecialization: new UntypedFormControl(null, Validators.required),
    });
  }

  public setValuesToFields(auditorProfile: AuditorProfile) {
    this.auditorForm.controls['auditorName'].setValue(auditorProfile.auditorName);
    this.auditorForm.controls['designation'].setValue(auditorProfile.designation);
    this.auditorForm.controls['yearsOfExperience'].setValue(auditorProfile.yearsOfExperience);
    this.auditorForm.controls['auditorEmail'].setValue(auditorProfile.auditorEmail);
    this.auditorForm.controls['professionQualification'].setValue(auditorProfile.professionQualification);
    this.auditorForm.controls['functionAndSpecialization'].setValue(auditorProfile.functionAndSpecialization);
  }

  public cancel() {
    this.router.navigate(["/side-navbar", "audit-profile-grid"]);
  }

  public createAuditorProfile() {
    if (this.auditorForm.valid) {
      this.auditorProfile = this.auditorForm.value;
      this.btnDisable = true;
      this.masterService.createAuditorProfile(this.auditorProfile).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.audit.Auditor.create.success'));
          this.btnDisable = false;
          this.router.navigate(["/side-navbar", "audit-profile-grid"]);
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.audit.Auditor.create.error'));
        },
        () => {
          this.router.navigate(["/side-navbar", "audit-profile-grid"]);
        }
      );
    }
    else {
      this.auditorForm.markAllAsTouched();
    }
  }

  public updateAuditorProfile() {
    if (this.auditorForm.valid && !this.showCustomError) {
      this.auditorProfile = this.auditorForm.value;
      this.auditorProfile.id = this.auditorIdForEdit;
      this.btnDisable = true
      this.masterService.updateAuditorProfile(this.auditorProfile, this.auditorIdForEdit).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.audit.Auditor.update.success'));
          this.router.navigate(["/side-navbar", "audit-profile-grid"]);
          this.btnDisable = false;
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.audit.Auditor.update.error'));
        },
        () => { }
      );
    } else {
      this.auditorForm.markAllAsTouched();
    }
  }


  /**show tooltip**/
  public showTooltip(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir.toggle(element);
    } else {
      this.tooltipDir.hide();
    }
  }

  public AuditorList: any[];
  public duplicateCheck(eve) {
    if (this.AuditorList?.length > 0) {
      const userExists = this.AuditorList?.some((user: any) => user.auditorName == (eve.target?.value === undefined ? eve.value.auditorName : eve.target.value));
      if (userExists) {
        this.customError = this.ewsNotificationService.getLangVal('admo.Audit.Auditor.exist');
        this.showCustomError = true;
        this.btnDisable = true;
      } else {
        this.showCustomError = false;
        this.btnDisable = false;
      }
    }

  }

  public getAllAuditorDetails() {
    this.masterService.getAllauditorProfile().subscribe(
      res => {
        this.AuditorList = res.result;
      }
    );
  }

}

