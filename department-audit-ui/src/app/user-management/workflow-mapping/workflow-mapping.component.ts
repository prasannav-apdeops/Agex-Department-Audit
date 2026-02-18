import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Department, Organization, DepartmentMapping, Subsidiary, FindObj, WorkflowMapping } from '../models/Organization';
import { OrganizationService } from '../services/organization.service';
import { JwtTokenService } from '../../services/jwt-token.service';

@Component({
  selector: 'grc-workflow-mapping',
  templateUrl: './workflow-mapping.component.html',
  styleUrls: ['./workflow-mapping.component.scss']
})
export class WorkflowMappingComponent implements OnInit {

  public OrgUserForm: UntypedFormGroup;
  public SubsidiryUserForm: UntypedFormGroup;
  public department: Department;
  public workflowMapping: WorkflowMapping;
  public organization: Organization;
  public subsidiary: Subsidiary;
  public FindObj: FindObj;
  public departmentId: any;
  public departmentName: any;
  public orgId: any;
  public orgName: any;
  public subId: any;
  public subName: any;
  public allDept: any;
  public orgDeptWorkflowIdforUpdate: any;
  public showSubsidiaryGrid: boolean = false;
  public showOrgDepartmentGrid: boolean = false;
  public showSubDepartmentGrid: boolean = false;
  public showDeleteConfirmationDialog: boolean = false;
  public showBtn: boolean = false;
  public orgDepartmentIdforDelete: any;
  public showOrgUserDialog: boolean = false;
  public SubsidiarygridData: any[];
  public OrgDepartmentGridData: any[];
  public SubDepartmentGridData: any[];
  public OrgmappedUsersGridData: any[];
  public showOgDataFeed: boolean = false;
  public showOrgDataGrid: boolean = false;
  public allUsers: any[];
  public title: string = "Create Workflow Mapping";
  public editable: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public routerSubscription: Subscription;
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
    this.loadUsers();
    this.hasWritePermission();
    this.organization = this.orgService.organization;
    this.orgId = this.organization.organizationId;
    this.orgName = this.organization.organizationName;
    this.getSubsideryDetails(this.orgId);
    this.getOrgDepartmentDetails(this.orgId);
  }

  public createOrgForm() {
    this.OrgUserForm = this.fb.group({
      checkerName: new UntypedFormControl(null, Validators.required),
      approverName: new UntypedFormControl(null, Validators.required),
      reviewerName: new UntypedFormControl(null, Validators.required),
    });
  }

  public getOrgDepartmentDetails(id) {
    let findObj: FindObj = new FindObj();
    findObj.organizationId = id;
    findObj.subsidiaryId = 0;
    this.orgService.getOrgDeptMapping(findObj).subscribe(
      res => {
        this.OrgDepartmentGridData = res.result.filter(res => res.activeFlag != 'N');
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

  // public onExpandHandler(event) {
  //   this.getSubDepartmentDetails(event.dataItem.subsidiaryId);
  // }

  public getSubDepartmentDetails(Subid) {
    let findObj: FindObj = new FindObj();
    findObj.organizationId = this.orgId;
    findObj.subsidiaryId = Subid;
    this.orgService.getOrgDeptMapping(findObj).subscribe(
      res => {
        this.SubDepartmentGridData = res.result;
        if (this.SubDepartmentGridData.length) {
          this.showSubDepartmentGrid = true;
        } else {
          this.showSubDepartmentGrid = false;
        }
      },
      err => { },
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
  public loadUsers(): void {
    this.orgService.getAllUsers().subscribe(
      res => {
        this.allUsers = res.result;
      });
  }

  public mapHandlerOrg(event) {
    this.orgService.workflowMapping = event.dataItem;
    this.departmentId = this.orgService.workflowMapping.departmentId;
    this.departmentName = this.orgService.workflowMapping.departmentName;
    this.showOrgUserDialog = true;
    this.createOrgForm();
    this.getOrgUserDetails();
  }

  public getOrgUserDetails() {
    const orgObj = {
      organizationId: this.orgId,
      subsidiaryId: 0,
      departmentId: parseInt(this.departmentId),
    };
    this.orgService.getOrgUserMapping(orgObj).subscribe(
      res => {
        this.OrgmappedUsersGridData = res.result;
        if (this.OrgmappedUsersGridData.length) {
          this.showOrgDataGrid = true;
          this.showOgDataFeed = false;
        } else {
          this.showOrgDataGrid = false;
          this.showOgDataFeed = true;
        }
      },
      err => {
        if (err.status == 412 || err.status == 404) {
          this.showOgDataFeed = true;
          this.showOrgDataGrid = false;
        }
      },
      () => { }
    );
  }


  closeOrgUserDialog() {
    this.showOrgUserDialog = false;
    this.OrgUserForm.reset();
    this.departmentId = null
  }

  public createOrgUserMapping() {
    if (this.OrgUserForm.valid) {
      let checkerobjValue = this.OrgUserForm.get('checkerName').value;
      let approverobjValue = this.OrgUserForm.get('approverName').value;
      let reviewerobjValue = this.OrgUserForm.get('reviewerName').value;
      let checkerobj = this.allUsers.filter(obj => obj.userId == checkerobjValue);
      let approverobj = this.allUsers.filter(obj => obj.userId == approverobjValue);
      let reviewerobj = this.allUsers.filter(obj => obj.userId == reviewerobjValue);
      let conf: WorkflowMapping = new WorkflowMapping();
      conf.organizationId = this.orgId;
      conf.organizationName = this.orgName;
      conf.subsidiaryId = 0;
      conf.subsidiaryName = 0;
      conf.departmentId = this.departmentId;
      conf.departmentName = this.departmentName;
      conf.checkerId = checkerobj[0].userId;
      conf.checkerName = checkerobj[0].userName;
      conf.approverId = approverobj[0].userId;
      conf.approverName = approverobj[0].userName;
      conf.reviewerId = reviewerobj[0].userId;
      conf.reviewerName = reviewerobj[0].userName;
      this.orgService.createOrgUserMapping(conf).subscribe(
        (res: any) => {
          this.ewsNotificationService.showNotification("User Mapping is Created");
          this.closeOrgUserDialog();
        },
        err => {
          this.ewsNotificationService.showErrorNotification("Error while creating User");
        },
        () => {

        }
      );
    }
    else {
      this.OrgUserForm.markAllAsTouched();
    }
  }

  public removeOrgUser(event) {
    const orgObj = {
      orgDeptWorkflowId: event.dataItem.orgDeptWorkflowId,
    };
    this.orgService.deleteOrganizationUser(orgObj).subscribe(
      (res) => {
        this.ewsNotificationService.showNotification("User is deleted");
        this.closeOrgUserDialog();
      },
      (error) => {
        this.ewsNotificationService.showErrorNotification("Error while removing User");
      },
      () => {

      });
  }

  public editHandler(event) {
    this.showOgDataFeed = true;
    this.showOrgDataGrid = false;
    this.editable = true;
    this.viewPage = false;
    this.showBtn = true;
    this.orgDeptWorkflowIdforUpdate = event.dataItem.orgDeptWorkflowId
    this.setValuesToFields(event.dataItem);
  }
  public setValuesToFields(value) {
    this.OrgUserForm.controls['checkerName'].setValue(value.checkerId);
    this.OrgUserForm.controls['approverName'].setValue(value.approverId);
    this.OrgUserForm.controls['reviewerName'].setValue(value.reviewerId);
  }
  public updateOrgUserMapping() {
    if (this.OrgUserForm.valid) {
      let checkerobjValue = this.OrgUserForm.get('checkerName').value;
      let approverobjValue = this.OrgUserForm.get('approverName').value;
      let reviewerobjValue = this.OrgUserForm.get('reviewerName').value;
      let checkerobj = this.allUsers.filter(obj => obj.userId == checkerobjValue);
      let approverobj = this.allUsers.filter(obj => obj.userId == approverobjValue);
      let reviewerobj = this.allUsers.filter(obj => obj.userId == reviewerobjValue);
      let conf: WorkflowMapping = new WorkflowMapping();
      conf.orgDeptWorkflowId = this.orgDeptWorkflowIdforUpdate;
      conf.organizationId = this.orgId;
      conf.organizationName = this.orgName;
      conf.subsidiaryId = 0;
      conf.subsidiaryName = 0;
      conf.departmentId = this.departmentId;
      conf.departmentName = this.departmentName;
      conf.checkerId = checkerobj[0].userId;
      conf.checkerName = checkerobj[0].userName;
      conf.approverId = approverobj[0].userId;
      conf.approverName = approverobj[0].userName;
      conf.reviewerId = reviewerobj[0].userId;
      conf.reviewerName = reviewerobj[0].userName;
      this.orgService.updateOrgUserMapping(conf).subscribe(
        (res: any) => {
          this.ewsNotificationService.showNotification("User Mapping is Updated");
          this.closeOrgUserDialog();
        },
        err => {
          this.ewsNotificationService.showErrorNotification("Error while updating User");
        },
        () => { }
      );
    }
    else {
      this.OrgUserForm.markAllAsTouched();
    }
  }

  public hasWritePermission() {
    let roles = ["ROLE_DEPARTMENT_MAPPING_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

}
