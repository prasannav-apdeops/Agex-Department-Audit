import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Department, Organization, DepartmentMapping, Subsidiary, FindObj } from '../models/Organization';
import { OrganizationService } from '../services/organization.service';
import { JwtTokenService } from '../../services/jwt-token.service';

@Component({
  selector: 'grc-department-mapping',
  templateUrl: './department-mapping.component.html',
  styleUrls: ['./department-mapping.component.scss']
})
export class DepartmentMappingComponent implements OnInit {

  public departmentCreateForm: UntypedFormGroup;
  public SubsidirydepartmentCreateForm: UntypedFormGroup;
  public deleteForm: UntypedFormGroup;
  public department: Department;
  public departmentMapping: any;
  public organization: Organization;
  public subsidiary: Subsidiary;
  public FindObj: FindObj;
  public title: string = "Create Department Mapping";
  public editable: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public routerSubscription: Subscription;
  public departmentId: any;
  public orgId: any;
  public orgName: any;
  public subId: any;
  public subName: any;
  public allDept: any;
  public emptyMsg: string;
  public errorMsgBlock: boolean = false;
  public showSubsidiaryGrid: boolean = false;
  public showOrgDepartmentGrid: boolean = false;
  public showSubDepartmentGrid: boolean = false;
  public showDeleteConfirmationDialog: boolean = false;
  public orgDepartmentIdforDelete: any;
  public showSubsidiryDialog: boolean = false;
  public pageSize = 5;
  public customError1: string;
  public showCustomError1: boolean = false;
  public customError2: string;
  public showCustomError2: boolean = false;
  public showDeleteConfirmationDialogSub: boolean = false;
  public showSubsidiryDialogView: boolean = false;
  public orgDepartmentIdforDeleteSub: any;
  public SubsidiarygridData: any[];
  public OrgDepartmentGridData: any[];
  public SubDepartmentGridData: any[];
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
    this.loadDeptDD();
    this.hasWritePermission();
    this.organization = this.orgService.organization;
    this.orgId = this.organization.organizationId;
    this.orgName = this.organization.organizationName;
    this.getSubsideryDetails(this.orgId);
    this.getOrgDepartmentDetails(this.orgId);
    this.departmentCreateForm.get("organizationName").setValue(this.organization.organizationName);
  }

  public loadDeptDD(): void {
    this.orgService.getAllDepartmentDropDown().subscribe(
      res => {
        this.allDept = res.result;
      });
  }

  public getOrgDepartmentDetails(id) {
    let findObj: FindObj = new FindObj();
    findObj.organizationId = id;
    findObj.subsidiaryId = 0;
    this.orgService.getOrgDeptMapping(findObj).subscribe(
      res => {
        this.OrgDepartmentGridData = res.result.filter(res => res.deleteFlag != 'D');
        this.OrgDepartmentGridData.sort((a, b) => (a.activeFlag < b.activeFlag) ? 1 : -1)
        if (this.OrgDepartmentGridData.length) {
          this.showOrgDepartmentGrid = true;
        } else {
          this.showOrgDepartmentGrid = false;
        }
      },
      err => { },
      () => { }
    );
  }

  public getSubDepartmentDetails(Subid) {
    let findObj: FindObj = new FindObj();
    findObj.organizationId = this.orgId;
    findObj.subsidiaryId = Subid;
    this.orgService.getOrgDeptMapping(findObj).subscribe(
      res => {
        this.SubDepartmentGridData = res.result.filter(res => res.deleteFlag != 'D');
        this.SubDepartmentGridData.sort((a, b) => (a.activeFlag < b.activeFlag) ? 1 : -1)
        if (this.SubDepartmentGridData.length) {
          this.showSubDepartmentGrid = true;
          this.errorMsgBlock = false
        } else {
          this.showSubDepartmentGrid = false;
        }
      },
      err => {
        if (err.status == 412 || err.status == 404) {
          this.showSubDepartmentGrid = false;
          this.errorMsgBlock = true
          this.emptyMsg = "No departments Mapped"
        }
      },
      () => { }
    );
  }

  public getSubsideryDetails(organizationId) {
    this.orgService.getSubsidiaryById(organizationId).subscribe(
      res => {
        this.SubsidiarygridData = res.result;
        if (this.SubsidiarygridData.length) {
          this.showSubsidiaryGrid = true;
        } else {
          this.showSubsidiaryGrid = false;
        }
      }
    );
  }

  public createForm() {
    this.departmentCreateForm = this.fb.group({
      organizationName: new UntypedFormControl(null, Validators.required),
      departmentName: new UntypedFormControl(null, Validators.required),
    });
  }

  public createSubForm() {
    this.SubsidirydepartmentCreateForm = this.fb.group({
      departmentName: new UntypedFormControl(null, Validators.required),
    });
  }
  public result1;
  public createDepartmentMapping() {
    if (this.departmentCreateForm.valid) {
      this.departmentMapping = this.departmentCreateForm.value;
      if (this.OrgDepartmentGridData == undefined) {
        this.result1 = [];
      } else {
        let res = this.OrgDepartmentGridData.filter(res => res.activeFlag != 'N')
        this.result1 = res.map(a => parseInt(a.departmentId));
      }
      let result2 = this.departmentMapping.departmentName.map(a => a.departmentId);
      let result3 = this.result1.filter(function (val) {
        return result2.indexOf(val) != -1;
      });
      if (result3.length == 0) {
        this.showCustomError1 = false;
        let SubsidiaryObj: any = [];
        this.departmentMapping.departmentName.forEach((eve) => {
          let conf: DepartmentMapping = new DepartmentMapping();
          conf.departmentId = eve.departmentId;
          conf.departmentName = eve.departmentName;
          conf.organizationId = this.orgId;
          conf.organizationName = this.orgName;
          conf.subsidiaryId = 0;
          conf.subsidiaryName = 0;
          SubsidiaryObj.push(conf)
        });
        this.btnDisable = true;
        this.orgService.createDepartmentMapping(SubsidiaryObj).subscribe(
          (res: any) => {
            this.ewsNotificationService.showNotification("Department Mapping is Created");
            this.departmentCreateForm.get("departmentName").reset();
            this.getOrgDepartmentDetails(this.orgId);
            this.btnDisable = false;
          },
          err => {
            this.ewsNotificationService.showErrorNotification("Error while creating Department");
          },
          () => {

          }
        );
      } else {
        this.showCustomError1 = true;
        this.customError1 = "Duplicate entry found";
      }

    }
    else {
      this.departmentCreateForm.markAllAsTouched();
    }
  }

  public onRemoveTag(eve) {
    this.showCustomError1 = false;
  }
  public subResult1;
  public createSubsidiryMapping() {
    if (this.SubsidirydepartmentCreateForm.valid) {
      this.departmentMapping = this.SubsidirydepartmentCreateForm.value;
      if (this.SubDepartmentGridData == undefined) {
        this.subResult1 = [];
      } else {
        let resSub = this.SubDepartmentGridData.filter(res => res.activeFlag != 'N')
        this.subResult1 = resSub.map(a => parseInt(a.departmentId));
      }
      let subResult2 = this.departmentMapping.departmentName.map(a => a.departmentId);
      let result3 = this.subResult1.filter(function (val) {
        return subResult2.indexOf(val) != -1;
      });
      if (result3.length == 0) {
        this.showCustomError1 = false;
        let SubsidiaryObj: any = [];
        this.departmentMapping.departmentName.forEach((eve) => {
          let conf: DepartmentMapping = new DepartmentMapping();
          conf.departmentId = eve.departmentId;
          conf.departmentName = eve.departmentName;
          conf.organizationId = this.orgId;
          conf.organizationName = this.orgName;
          conf.subsidiaryId = this.subId;
          conf.subsidiaryName = this.subName;
          SubsidiaryObj.push(conf)
        });
        this.btnDisable = true;
        this.orgService.createDepartmentMapping(SubsidiaryObj).subscribe(
          (res: any) => {
            this.ewsNotificationService.showNotification("Department Mapping is Created");
            this.subId = null;
            this.subName = null;
            this.closeSubsidiryDialog();
            this.btnDisable = false;
          },
          err => {
            this.ewsNotificationService.showErrorNotification("Error while creating Department");
          },
          () => {

          }
        );
      } else {
        this.showCustomError2 = true;
        this.customError2 = "Duplicate entry found";
      }
    }
    else {
      this.departmentCreateForm.markAllAsTouched();
    }
  }
  public onRemoveTagSub(eve) {
    this.showCustomError2 = false;
  }

  public mapHandler(event) {
    this.orgService.subsidiary = event.dataItem;
    this.subId = this.orgService.subsidiary.subsidiaryId
    this.subName = this.orgService.subsidiary.subsidiaryName
    this.showSubsidiryDialog = true;
    this.createSubForm();
    this.showSubDepartmentGrid = false;
    this.getSubDepartmentDetails(this.subId);
  }

  public cancel() {
    this.router.navigate(["/side-navbar", "department-mapping-grid"]);
  }

  closeSubsidiryDialog() {
    this.showSubsidiryDialog = false;
    this.SubsidirydepartmentCreateForm.reset();
  }

  closeSubsidiryDialogView() {
    this.showSubsidiryDialogView = false;
  }

  // ***************************Delete or remove organization mapped departments
  public removeHandlerOgrDepartment(event) {
    this.departmentMapping = event.dataItem;
    this.orgDepartmentIdforDelete = this.departmentMapping.orgDepartmentId;
    this.showDeleteConfirmationDialog = true;
    this.createDeleteForm();
  }
  public closeDeleteConfirmationDialog() {
    this.showDeleteConfirmationDialog = false;
  }

  public createDeleteForm() {
    this.deleteForm = this.fb.group({
      remarks: new UntypedFormControl(null, Validators.required),
    });
  }
  public cancelDelete() {
    this.closeDeleteConfirmationDialog();
  }

  /**method Organization from both backend and front end**/
  public removeOrganizationDept() {
    const orgObj = {
      orgDepartmentId: this.orgDepartmentIdforDelete,
      remarks: this.deleteForm.get('remarks').value
    };
    if (this.deleteForm.valid) {
      this.btnDisable = true;
      this.orgService.inactiveOrganizationDepartment(orgObj).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification("Department is deactivated");
          this.orgDepartmentIdforDelete = "";
          this.btnDisable = false;
        },
        (error) => {
          this.ewsNotificationService.showErrorNotification("Error while deactivating Department");
        },
        () => {
          this.closeDeleteConfirmationDialog();
          this.getOrgDepartmentDetails(this.orgId);
        });
    }
    else {
      this.deleteForm.markAllAsTouched();
    }
  }

  /**method softdeletes Organization from both backend and front end**/

  public removeHandlerSubDepartment(event) {
    this.departmentMapping = event.dataItem;
    this.orgDepartmentIdforDeleteSub = this.departmentMapping.orgDepartmentId;
    this.showDeleteConfirmationDialogSub = true;
    this.createDeleteForm();
  }
  public closeDeleteConfirmationDialogSub() {
    this.showDeleteConfirmationDialogSub = false;
  }

  public createDeleteFormSub() {
    this.deleteForm = this.fb.group({
      remarks: new UntypedFormControl(null, Validators.required),
    });
  }
  public cancelDeleteSub() {
    this.closeDeleteConfirmationDialogSub();
  }

  public removeSubDepartment() {
    const orgObj = {
      orgDepartmentId: this.orgDepartmentIdforDeleteSub,
      remarks: this.deleteForm.get('remarks').value
    };
    this.btnDisable = true;
    this.orgService.inactiveOrganizationDepartment(orgObj).subscribe(
      (res) => {
        this.ewsNotificationService.showNotification("Department is deactivated");
        this.orgDepartmentIdforDelete = "";
        this.btnDisable = false;
      },
      (error) => {
        this.ewsNotificationService.showErrorNotification("Error while deactivating Department");
      },
      () => {
        this.getSubDepartmentDetails(this.subId);
        this.closeDeleteConfirmationDialogSub();
      });
  }

  public viewHandler(dataItem) {
    this.showSubDepartmentGrid = false;
    this.orgService.subsidiary = dataItem;
    this.subId = this.orgService.subsidiary.subsidiaryId
    this.subName = this.orgService.subsidiary.subsidiaryName
    this.showSubsidiryDialogView = true;
    this.getSubDepartmentDetails(this.subId);
  }
  public hasWritePermission() {
    let roles = ["ROLE_DEPARTMENT_MAPPING_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

}

