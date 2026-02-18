import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Control } from '../models/library';
import { RiskLibraryService } from '../services/library.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-control-library-standalone',
  templateUrl: './control-library-standalone.component.html',
  styleUrls: ['./control-library-standalone.component.scss']
})
export class ControlLibraryStandaloneComponent implements OnInit {

  public controlCreationForm: UntypedFormGroup;
  public dropDownValues: any;
  public control: Control;
  public organizationList: any;
  public departmentList: any;
  public financialYearList: any;
  public financialPeriodList: any;


  public editable: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public title: string = "itrisk.management.control.library.createcontrol";
  public routerSubscription: Subscription;
  public isDisabled = true;
  public controlIdForEdit;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;

  constructor(private fb: UntypedFormBuilder,
    private controlLibraryService: RiskLibraryService,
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
    this.loadOrganizationDetail();
    this.loadGetAllMaster();
    this.loadGetAllDepartment();
    if (this.editable) {
      this.title = "itrisk.management.control.library.editcontrol";
    } else if (this.viewPage) {
      this.title = "itrisk.management.control.library.viewcontrol";
    }
    if (this.editable || this.viewPage) {
      this.control = this.controlLibraryService.control;
      this.controlIdForEdit = this.control.controlId
      this.setValuesToFields(this.control);
    }
  }

  public loadGetAllDepartment(): void {
    this.controlLibraryService.getAllDepartment().subscribe((response: any) => {
      this.departmentList = response.result.filter((res: any) => res.activeFlag == 'Y');
    })
  };

  public loadOrganizationDetail(): void {
    this.controlLibraryService.getAllOrganizations().subscribe((response: any) => {
      this.organizationList = response.result.filter((res: any) => res.activeFlag == 'Y');
    })
  };

  public loadGetAllMaster(): void {
    this.controlLibraryService.getAllMaster().subscribe((response: any) => {
      this.financialYearList = response.result.financialYear;
      this.financialPeriodList = response.result.financialPeriod;
    })
  }

  public createForm() {
    this.controlCreationForm = this.fb.group({
      financialYear: new UntypedFormControl(null),
      financialPeriod: new UntypedFormControl(null),
      organization: new UntypedFormControl(null),
      department: new UntypedFormControl(null),
      partiesResponsible: new UntypedFormControl(null),
      mitigationControl: new UntypedFormControl(null,Validators.required),
      reason: new UntypedFormControl(null),
    });
  }
  public setValuesToFields(control: Control) {
    this.controlCreationForm.controls['financialYear'].setValue(control.financialYear);
    this.controlCreationForm.controls['financialPeriod'].setValue(control.financialPeriod);
    this.controlCreationForm.controls['organization'].setValue(control.organization);
    this.controlCreationForm.controls['department'].setValue(control.department);
    this.controlCreationForm.controls['partiesResponsible'].setValue(control.partiesResponsible);
    this.controlCreationForm.controls['mitigationControl'].setValue(control.mitigationControl);
    this.controlCreationForm.controls['reason'].setValue(control.reason);
  }

  public createControl() {
    if (this.controlCreationForm.valid) {
      this.control = this.controlCreationForm.value;
      this.btnDisable = true
      this.controlLibraryService.createControl(this.control).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.control.library.controliscreated'));
          this.viewPage = true;
          this.btnDisable = false;
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.control.library.errorwhilecreatingcontrol'));
        },
        () => {
          this.router.navigate(["/side-navbar", "control-library-standalone-grid"]);
        }
      );
    }
    else {
      this.controlCreationForm.markAllAsTouched();
    }
  }
  public updateControl() {
    if (this.controlCreationForm.valid) {
      this.control = this.controlCreationForm.value;
      this.control.controlId = this.controlIdForEdit;
      this.btnDisable = true
      this.controlLibraryService.updateControl(this.control).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.control.library.controlisupdated'));
          this.viewGrid();
          this.btnDisable = false;
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.control.library.errorwhileupdatingcontrol'));
        },
        () => { }
      );
    } else {
      this.controlCreationForm.markAllAsTouched();
    }
  }
  public editControl() {
    this.editable = true;
    this.viewPage = false;
    this.title = "itrisk.management.control.library.editcontrol";
  }
  public cancel() {
    this.router.navigate(["/side-navbar", "control-library-standalone-grid"]);
  }

  public viewGrid() {
    this.router.navigate(["/side-navbar", "control-library-standalone-grid"]);
  }
  public hasWritePermission() {
    let roles = ["ROLE_CLIB_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }
}
