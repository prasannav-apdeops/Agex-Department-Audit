import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Department } from '../models/Organization';
import { OrganizationService } from '../services/organization.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-department-master',
  templateUrl: './department-master.component.html',
  styleUrls: ['./department-master.component.scss']
})
export class DepartmentMasterComponent implements OnInit {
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
    this.createForm();
    this.hasWritePermission();
    this.getAllDepartmentDetails();
    if (this.editable) {
      this.title = "master.common.department.update";
    } else if (this.viewPage) {
      this.title = "master.common.department.view";
    }
    if (this.editable || this.viewPage) {
      this.department = this.orgService.department;
      this.departmentId = this.department.departmentId
      this.setValuesToFields(this.department);
    }
  }

  public getAllDepartmentDetails() {
    this.orgService.getAllDepartment().subscribe(
      res => {
        this.DepList = res.result.filter(res => res.deleteFlag != 'D');
        
      }
    );
  }

  public duplicateCheck(eve) {
    const userExists = this.DepList.some(user => user.departmentName == eve.target.value && user.activeFlag != 'N');
    if (userExists) {
      this.showCustomError = true;
      this.customError = "Department Already exists";
    } else {
      this.showCustomError = false;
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
    this.router.navigate(["/side-navbar", "department-grid"]);
  }

  public viewGrid() {
    this.router.navigate(["/side-navbar", "department-grid"]);
  }

  public createDepartment(val) {
    if (this.departmentCreateForm.valid) {
      this.department = this.departmentCreateForm.value;
      if (val == 'save') {
        this.btnDisable = true;
        this.orgService.createDepartment(this.department).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "department-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.common.department.create.msg'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.common.department.create.error'));
          },
          () => {

          }
        );
      } else {
        this.department.departmentId = this.departmentId;
        this.btnDisable = true;
        this.orgService.updateDepartment(this.department).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "department-grid"]);
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('master.common.department.update.msg'));
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('master.common.department.update.error'));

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
    let roles = ["ROLE_DEPARTMENT_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }
  
}
