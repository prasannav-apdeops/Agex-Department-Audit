import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Department } from '../model/organization';
import { MasterService } from '../service/master.service'
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-department-create',
  templateUrl: './department-create.component.html',
  styleUrls: ['./department-create.component.scss']
})
export class DepartmentCreateComponent implements OnInit {

  public departmentCreateForm: UntypedFormGroup;
  public department: Department;
  public title: string = "master.common.department.create";
  public editable: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public routerSubscription: Subscription;
  public departmentId: any;
  public DepList: any;
  public customError: string;
  public showCustomError: boolean = false;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;

  constructor(private fb: UntypedFormBuilder,
    private masterService: MasterService,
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
    this.hasWritePermission();
    this.getAllDepartmentDetails();
    if (this.editable) {
      this.title = "master.common.department.update";
    } else if (this.viewPage) {
      this.title = "master.common.department.view";
    }
    if (this.editable || this.viewPage) {
      this.department = this.masterService.department;
      this.departmentId = this.department.departmentId
      this.setValuesToFields(this.department);
    }
  }

  public getAllDepartmentDetails() {
    this.masterService.getAllDepartment().subscribe(
      res => {
        this.DepList = res.result.filter(res => res.activeFlag == 'Y');

      }
    );
  }

  public changeDepratment(): void {
    let trimValue = this.departmentCreateForm.value
    this.departmentCreateForm.patchValue({
      departmentName: trimValue.departmentName?.trim()
    })
    this.duplicateCheck(this.departmentCreateForm)
  }


  public duplicateCheck(eve) {
    if (this.DepList?.length > 0) {
      const userExists = this.DepList?.some((user: any) => user.departmentName == (eve.target?.value === undefined ? eve.value.departmentName : eve.target.value) && user.activeFlag == 'Y');
      if (userExists) {
        this.customError = this.ewsNotificationService.getLangVal('master.risk.department.already.exists');
        this.showCustomError = true;
      } else {
        this.showCustomError = false;
      }
    }

  }

  public createForm() {
    this.departmentCreateForm = this.fb.group({
      departmentName: new UntypedFormControl(null, Validators.required),
    });
  }

  public setValuesToFields(department: Department) {
    this.departmentCreateForm.controls['departmentName'].setValue(department.departmentName);
  }

  public editDepartment() {
    this.editable = true;
    this.viewPage = false;
    //this.title = "Edit Department";
  }

  public cancel() {
    this.router.navigate(["/side-navbar", "view-department-grid"]);
  }

  public viewGrid() {
    this.router.navigate(["/side-navbar", "view-department-grid"]);
  }

  public createDepartment(val) {
    if (this.departmentCreateForm.valid && !this.showCustomError) {
      this.department = this.departmentCreateForm.value;
      this.btnDisable = true;
      if (val == 'save') {
        this.masterService.createDepartment(this.department).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "view-department-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.common.department.create.msg'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.common.department.create.error'));
            this.btnDisable = false;
          },
          () => {

          }
        );
      } else {
        this.department.departmentId = this.departmentId;
        this.btnDisable = true;
        this.masterService.updateDepartment(this.department).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "view-department-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.common.department.update.msg'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.common.department.update.error'));
            this.btnDisable = false;
          },
          () => {

          }
        );
      }
    }
    else {
      this.departmentCreateForm.markAllAsTouched();
    }
  }

  public hasWritePermission() {
    let roles = ["ROLE_DPT_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

}

