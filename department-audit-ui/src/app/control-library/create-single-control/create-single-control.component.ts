import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Control } from '../models/control';
import { ControlLibraryService } from '../services/control-library.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'ews-create-single-control',
  templateUrl: './create-single-control.component.html',
  styleUrls: ['./create-single-control.component.scss']
})
export class CreateSingleControlComponent implements OnInit {
  public controlCreationForm: UntypedFormGroup;
  public dropDownValues: any;
  public control: Control;
  public controlTypeValues: any;
  public controlCategoryValues: any;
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
    private controlLibraryService: ControlLibraryService,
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

  public loadDropdown(): void {
    this.controlLibraryService.getAllDropDownValues().subscribe(
      res => {
        this.dropDownValues = res.result;
        this.controlCategoryValues = this.dropDownValues.controlCategory;
        this.controlTypeValues = this.dropDownValues.controlType;
      });
  }

  public createForm() {
    this.controlCreationForm = this.fb.group({
      //controlId: new FormControl(),
      controlName: new UntypedFormControl(null, [
        Validators.required,
        Validators.pattern(/^(\s+\S+\s*)*(?!\s).*$/)
      ]),
      controlDesc: new UntypedFormControl(null, [
        Validators.required,
        Validators.pattern(/^(\s+\S+\s*)*(?!\s).*$/)
      ]),
      controlType: new UntypedFormControl(null, Validators.required),
      controlCategory: new UntypedFormControl(null, Validators.required),
    });
  }
  public setValuesToFields(control: Control) {
    //this.controlCreationForm.controls['controlId'].setValue(control.controlId);
    this.controlCreationForm.controls['controlName'].setValue(control.controlName);
    this.controlCreationForm.controls['controlDesc'].setValue(control.controlDesc);
    this.controlCreationForm.controls['controlType'].setValue(control.controlType);
    this.controlCreationForm.controls['controlCategory'].setValue(control.controlCategory);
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
          this.router.navigate(["/side-navbar", "control-library"]);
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
    this.router.navigate(["/side-navbar", "control-library"]);
  }

  public viewGrid() {
    this.router.navigate(["/side-navbar", "control-library"]);
  }
  public hasWritePermission() {
    let roles = ["ROLE_IT_CONTROL_LIBRARY_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }
}
