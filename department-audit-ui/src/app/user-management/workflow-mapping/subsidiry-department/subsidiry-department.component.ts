import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Department, Organization, DepartmentMapping, Subsidiary, FindObj, WorkflowMapping } from '../../models/Organization';
import { OrganizationService } from '../../services/organization.service';

@Component({
  selector: 'grc-subsidiry-department',
  templateUrl: './subsidiry-department.component.html',
  styleUrls: ['./subsidiry-department.component.scss']
})
export class SubsidiryDepartmentComponent implements OnInit {
  @Input() public risk: any;
  public SubDepartmentGridData: any[];
  public OrgUserForm: UntypedFormGroup;
  public workflowMapping: WorkflowMapping;

  public minGridHeight = "250px";
  public allUsers: any[];
  public departmentId: any;
  public departmentName: any;
  public orgId: any;
  public orgName: any;
  public subId: any;
  public subName: any;
  //public loading: boolean = true;

  public showSubUserDialog: boolean = false;
  public OrgmappedUsersGridData: any[];
  public showOgDataFeed: boolean = false;
  public showOrgDataGrid: boolean = false;

  public skip = 0;
  public pageSize = 10;


  constructor(private fb: UntypedFormBuilder,
    private orgService: OrganizationService,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute,
    private router: Router) { }

  ngOnInit(): void {
    this.loadUsers()
    this.orgId = this.risk.organizationId;
    this.orgName = this.risk.organizationName;
    this.getSubDepartmentDetails()
  }

  public createOrgForm() {
    this.OrgUserForm = this.fb.group({
      checkerName: new UntypedFormControl(null, Validators.required),
      approverName: new UntypedFormControl(null, Validators.required),
      reviewerName: new UntypedFormControl(null, Validators.required),
    });
  }

  public loadUsers(): void {
    this.orgService.getAllUsers().subscribe(
      res => {
        this.allUsers = res.result;
      });
  }

  public getSubDepartmentDetails() {
    let findObj: FindObj = new FindObj();
    findObj.organizationId = this.risk.organizationId;
    findObj.subsidiaryId = this.risk.subsidiaryId;
    this.orgService.getOrgDeptMapping(findObj).subscribe(
      res => {
        this.SubDepartmentGridData = res.result;
        // if (this.SubDepartmentGridData.length) {
        //   this.showSubDepartmentGrid = true;
        // } else {
        //   this.showSubDepartmentGrid = false;
        // }
      },
      err => { },
      () => { }
    );
  }

  public mapHandlerSub(event) {
    this.orgService.workflowMapping = event.dataItem;
    this.departmentId = this.orgService.workflowMapping.departmentId;
    this.departmentName = this.orgService.workflowMapping.departmentName;
    this.showSubUserDialog = true;
    this.createOrgForm();
    this.getOrgUserDetails();
  }

  public getOrgUserDetails() {
    const orgObj = {
      organizationId: this.orgId,
      subsidiaryId: this.risk.subsidiaryId,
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

  closeSubUserDialog() {
    this.showSubUserDialog = false;
    this.OrgUserForm.reset();
    this.departmentId = null
  }

  public createOrgUserMapping() {
    if (this.OrgUserForm.valid) {
      let checkerobj = this.OrgUserForm.get('checkerName').value;
      let approverobj = this.OrgUserForm.get('approverName').value;
      let reviewerobj = this.OrgUserForm.get('reviewerName').value;
      let conf: WorkflowMapping = new WorkflowMapping();
      conf.organizationId = this.orgId;
      conf.organizationName = this.orgName;
      conf.subsidiaryId = this.risk.subsidiaryId;
      conf.subsidiaryName = this.risk.subsidiaryName;
      conf.departmentId = this.departmentId;
      conf.departmentName = this.departmentName;
      conf.checkerId = checkerobj.userId;
      conf.checkerName = checkerobj.userName;
      conf.approverId = approverobj.userId;
      conf.approverName = approverobj.userName;
      conf.reviewerId = reviewerobj.userId;
      conf.reviewerName = reviewerobj.userName;
      this.orgService.createOrgUserMapping(conf).subscribe(
        (res: any) => {
          this.ewsNotificationService.showNotification("User Mapping is Created");
          this.closeSubUserDialog();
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


  
  public removeSubUser(event) {
    const orgObj = {
      orgDeptWorkflowId: event.dataItem.orgDeptWorkflowId,
    };
    this.orgService.deleteOrganizationUser(orgObj).subscribe(
      (res) => {
        this.ewsNotificationService.showNotification("User is deleted");
        this.closeSubUserDialog();
      },
      (error) => {
        this.ewsNotificationService.showErrorNotification("Error while removing User");
      },
      () => {

      });
  }

}
