import { Component, OnInit,ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { UserManagement } from '../models/user';
import { CnfgMenu } from '../models/cnfg-menu';
import { UserGroup } from '../models/user-group';
import { UserGroupService } from '../services/user-group.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

import * as bcrypt from 'bcryptjs';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';

@Component({
  selector: 'ews-user-creation',
  templateUrl: './user-creation.component.html',
  styleUrls: ['./user-creation.component.scss']
})
export class UserCreationComponent implements OnInit {

  public userCreationForm: FormGroup;
  public statusList: any[] = [{ "text": "On", "value": "Y" }, { "text": "Off", "value": "N" }];
  public accessMenuGridData: CnfgMenu[];
  public accessMenuGridData2: CnfgMenu[];
  public accessMenuGridData3: CnfgMenu[];
  public accessMenuGridData4: CnfgMenu[];
  public accessMenuGridData5: CnfgMenu[];
  public accessMenuGridData6: CnfgMenu[];
  public groupList1: UserGroup[];
  public userList: UserManagement[];
  public autoUsedID: any;
  public uniqueUserName: any = [];
  public isDuplicateName = false;
  public orgList: any;
  public orgDepartmentList: any;
  public selectedGroup: UserGroup;
  public groupMenu1: boolean = false;
  public groupMenu2: boolean = false;
  public groupMenu3: boolean = false;
  public groupMenu4: boolean = false;
  public groupMenu5: boolean = false;
  public groupMenu6: boolean = false;
  public userManagement: UserManagement;
  public selectedStatus: any;
  public editable: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public groupName: string;
  public groupName2: string;
  public groupName3: string;
  public groupName4: string;
  public groupName5: string;
  public groupName6: string;
  public workflowLevelList: string[] = ['L1', 'L2', 'L3', 'L4'];
  public employeeGradeList: string[];
  public title: string = "Create User";
  public btnDisable: boolean = false;
  public showSubDD: boolean = false;
  public showDepDD: boolean = false;
  public orgGroupList: any = [];
  public roleBasedMenuList: any = [];
  public groupList2: any = [];
  public groupList3: any = [];
  public groupList4: any = [];
  public groupList5: any = [];
  public groupList6: any = [];
  public isActiveStatus = false;
  public hasWriteAccess = false;
  public auditableEntity: any;
  public auditableEntityId: any;
  public auditableEntityString: any;
  public routerSubscription: Subscription;
  public skip = 0;
  public pageSize = 10;
  public loading: boolean = false;
  public isHistoryTable = false;
  public isHistoryLoading = false;
  public isLoading = false;

    @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  constructor(private fb: FormBuilder,
    private userGroupService: UserGroupService,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute,
    private router: Router) {
    /**read parametes from router**/
    this.routerSubscription = this.activatedRoute.queryParams.subscribe(params => {
      this.editable = params["editable"] ? JSON.parse(params["editable"]) : false;
      this.viewPage = params["viewPage"] ? JSON.parse(params["viewPage"]) : false;
      this.isParmsLoaded = true;
    });
    if (!this.viewPage) {
      this.loadEmployeeGradeList();
    }
    this.getAllUsers();
    this.auitableEntityGetAll();

  }

  ngOnInit(): void {
    this.hasWritePermission();
    this.createForm();
    if (this.editable) {
      this.title = "Edit User";
      this.isEditable = this.editable;
      this.isHistoryTable = true;
    } else if (this.viewPage) {
      this.title = "View User";
      this.isHistoryTable = true;
    }
    if (this.viewPage) {
      let userObj = this.userGroupService.userManagement;
      this.userGroupService.getUserViewValues(userObj.userId).subscribe(res => {
        this.userManagement = res.result.User;
        console.log("s", this.userManagement)
        this.setValuesToFields(this.userManagement);
        this.auditableEntity = this.userManagement.cnfgUserGroup[0]?.auditableEntity;
        this.auditableEntityId = this.userManagement.cnfgUserGroup[0]?.auditableEntityId;
        this.auditableEntityString = this.userManagement.cnfgUserGroup[0]?.auditableEntityString;
      });
    }
    if (this.editable) {
      let userObj: any = this.userGroupService.userManagement;
      this.userGroupService.getUserViewValues(userObj.User.userId).subscribe(res => {
        this.userManagement = res.result.User;
        this.setValuesToFields(this.userManagement);
      });
    }

  }



  public onSelectedGroupChangeAdmo(group: any, type: any) {
    let groupVar: any = {
      group1: 'groupList1', group2: 'groupList2', group3: 'groupList3', group4: 'groupList4',
      group5: 'groupList5', group6: 'groupList6',
    }
    let groupArr: any = [];
    let checkGroupVale1: any;
    let checkGroupVale2: any;
    let checkGroupVale3: any;
    let checkGroupVale4: any;
    let checkGroupVale5: any;
    let checkGroupVale6: any;
    if (this.userCreationForm.value['cnfgUserGroup']) {
      checkGroupVale1 = this.groupList1.find((obj: any) => obj.groupId == group);
      groupArr.push(checkGroupVale1.groupName)
      let json = {
        groupId: this.userCreationForm.value.cnfgUserGroup
      }
      this.groupJsonArray.push(json)
    } if (this.userCreationForm.value['cnfgUserGroup2']) {
      checkGroupVale2 = this.groupList2.find((obj: any) => obj.groupId == group);
      groupArr.push(checkGroupVale2.groupName)
      let json = {
        groupId: this.userCreationForm.value.cnfgUserGroup2
      }
      this.groupJsonArray.push(json)
    } if (this.userCreationForm.value['cnfgUserGroup3']) {
      checkGroupVale3 = this.groupList3.find((obj: any) => obj.groupId == group);
      groupArr.push(checkGroupVale3.groupName)
      let json = {
        groupId: this.userCreationForm.value.cnfgUserGroup3
      }
      this.groupJsonArray.push(json)
    } if (this.userCreationForm.value['cnfgUserGroup4']) {
      checkGroupVale4 = this.groupList4.find((obj: any) => obj.groupId == group);
      groupArr.push(checkGroupVale4.groupName)
      let json = {
        groupId: this.userCreationForm.value.cnfgUserGroup4
      }
      this.groupJsonArray.push(json)
    }
    if (this.userCreationForm.value['cnfgUserGroup5']) {
      checkGroupVale5 = this.groupList5.find((obj: any) => obj.groupId == group);
      groupArr.push(checkGroupVale5.groupName)
      let json = {
        groupId: this.userCreationForm.value.cnfgUserGroup5
      }
      this.groupJsonArray.push(json)
    }
    if (this.userCreationForm.value['cnfgUserGroup6']) {
      checkGroupVale6 = this.groupList5.find((obj: any) => obj.groupId == group);
      groupArr.push(checkGroupVale6.groupName)
      let json = {
        groupId: this.userCreationForm.value.cnfgUserGroup6
      }
      this.groupJsonArray.push(json)
    }
    let uniqueArray = this.groupJsonArray.filter((obj, index, self) =>
      index === self.findIndex((group: any) => (group.groupId === obj.groupId))
    );
    this.groupJsonArray = uniqueArray;
    let filterJson = this.roleBasedMenuList.find((filter: any) => filter.groupId === group);

    // Filter Admin and Admin-View Both(Audit and ERM)
    const filterMap = {
      'Admin-Viewer': {
        'Audit': 'ERM',
        'ERM': 'Audit'
      },
      'Admin': {
        'Audit': 'ERM',
        'ERM': 'Audit'
      }
    };
    const { assignRole, assignModule } = filterJson;
    if (filterMap[assignRole] && filterMap[assignRole][assignModule]) {
      const targetModule = filterMap[assignRole][assignModule];
      this.roleBasedMenuList = this.roleBasedMenuList.filter((item: any) =>
        item.assignRole === assignRole && item.assignModule === targetModule);
    }

    // Filter Maker and Checker Both(Audit and ERM)
    const filterParams = {
      'Maker': {
        'Audit': 'Audit-Maker',
        'ERM': 'ERM-Maker'
      },
      'Checker': {
        'Audit': 'Audit-Checker',
        'ERM': 'ERM-Checker'
      }
    };
    const role = filterJson.assignRole;
    const module = filterJson.assignModule;
    if (filterParams[role] && filterParams[role][module]) {
      this.roleBasedMenuList = this.roleBasedMenuList.filter(item => {
        const isModuleMatch = item.assignModule === module || item.assignModule === 'Audit' || item.assignModule === 'ERM';
        const isRoleMatch = ['Admin-Viewer', 'Maker', 'Checker'].includes(item.assignRole);
        if (item.assignModule === module && item.assignRole === role) {
          return false;
        }
        return isModuleMatch && isRoleMatch;
      });
    }

    // Viewer and Approver
    const filterItems = (module, role, filterJson) => {
      return this.roleBasedMenuList.filter(item =>
        filterJson.assignModule.includes(item.assignModule) &&
        filterJson.assignRole.includes(item.assignRole) &&
        !(item.assignModule === module && item.assignRole === role)
      );
    };
    // Defining filterJson for different roles
    const filterJsonViewer = {
      assignModule: ['Audit', 'ERM'],
      assignRole: ['Admin-Viewer', 'Viewer']
    };
    const filterJsonApprover = {
      assignModule: ['Audit', 'ERM'],
      assignRole: ['Admin-Viewer', 'Approver']
    };
    // Applying the filter logic based on the `assignRole`
    if (filterJson.assignRole === 'Viewer') {
      this.roleBasedMenuList = filterItems(filterJson.assignModule, 'Viewer', filterJsonViewer);
    }
    if (filterJson.assignRole === 'Approver') {
      this.roleBasedMenuList = filterItems(filterJson.assignModule, 'Approver', filterJsonApprover);
    }
    for (var datum in groupVar) {
      if (datum != group) {
        let reassignVar = groupVar[datum]
        let dummyGroupList: any = []
        this.roleBasedMenuList.forEach((ele: any) => {
          if (!(groupArr.includes(ele.groupName))) {
            dummyGroupList.push(ele)
          }
        })
        this[reassignVar] = JSON.parse(JSON.stringify(dummyGroupList))
      }
    }
    this.groupJsonArray.forEach((element) => {
      this.roleBasedMenuList = this.roleBasedMenuList.filter((obj: any) => obj.groupId != element.groupId);
    });

    if (type == 'group1') {
      this.groupName = checkGroupVale1.groupName;
      this.groupMenu1 = true;
      this.accessMenuGridData = checkGroupVale1.cnfgMenu.map(menuItem => {
        return this.setReadWriteAccess(menuItem);
      });
    } else if (type == 'group2') {
      this.groupMenu2 = true;
      this.groupName2 = checkGroupVale2.groupName;
      this.accessMenuGridData2 = checkGroupVale2.cnfgMenu.map(menuItem => {
        return this.setReadWriteAccess(menuItem);
      });
    } else if (type == 'group3') {
      this.groupMenu3 = true;
      this.groupName3 = checkGroupVale3.groupName;
      this.accessMenuGridData3 = checkGroupVale3.cnfgMenu.map(menuItem => {
        return this.setReadWriteAccess(menuItem);
      });
    } else if (type == 'group4') {
      this.groupMenu4 = true;
      this.groupName4 = checkGroupVale4.groupName;
      this.accessMenuGridData4 = checkGroupVale4.cnfgMenu.map(menuItem => {
        return this.setReadWriteAccess(menuItem);
      });
    }
    else if (type == 'group5') {
      this.groupMenu5 = true;
      this.groupName5 = checkGroupVale5.groupName;
      this.accessMenuGridData5 = checkGroupVale5.cnfgMenu.map(menuItem => {
        return this.setReadWriteAccess(menuItem);
      });
    }
    else if (type == 'group6') {
      this.groupMenu6 = true;
      this.groupName6 = checkGroupVale6.groupName;
      this.accessMenuGridData6 = checkGroupVale6.cnfgMenu.map(menuItem => {
        return this.setReadWriteAccess(menuItem);
      });
    }
  }


  groupJsonArray: any = [];



  public createForm() {
    this.userCreationForm = this.fb.group({
      userId: [null, Validators.required],
      userFirstName: [null, Validators.required],
      userLastName: [null, Validators.required],
      password: [null, Validators.required],
      phoneNumber: [null, Validators.required],
      grade: [null],
      cnfgUserGroup: [null, Validators.required],
      cnfgUserGroup2: [null],
      cnfgUserGroup3: [null],
      cnfgUserGroup4: [null],
      cnfgUserGroup5: [null],
      cnfgUserGroup6: [null],
       email: [null, [Validators.required, Validators.pattern(/^(([-\w\d]+)(\.[-\w\d]+)*@([-\w\d]+)(\.[-\w\d]+)*(\.[a-zA-Z]{2,24}){1,2})$/)]],
      auditableEntityString: [null],
      auditableEntity: [null, Validators.required],
      auditableEntityId: [null],
    });
  }

  public updateUser() {
    this.userCreationForm.removeControl('password');
    if (this.userCreationForm.valid && this.isActiveStatus) {
      let json: any = {
        cnfgUserGroup: this.groupJsonArray,
        accountDeleted: "N",
        email: this.userCreationForm.value.email,
        grade: this.userCreationForm.value.grade,
        phoneNumber: this.userCreationForm.value.phoneNumber,
        userId: this.userCreationForm.value.userId,
        userFirstName: this.userCreationForm.value.userFirstName,
        userLastName: this.userCreationForm.value.userLastName,
        accountActive: this.activeStatus,
        homePage:this.landingPage
      }
      this.btnDisable = true;
      this.userGroupService.updateUser(json).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.userGroupService.getLangVal('user.management.user.is.updated'));
          this.btnDisable = false;
          this.viewPage = true;
          this.router.navigate(["/side-navbar", "user-details"]);
          this.title = "View User";
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.userGroupService.getLangVal('user.management.user.error.updated'));
        },
        () => {

        }
      );
    } else {
      this.userCreationForm.markAllAsTouched();
    }
  }

  public cancel() {
    this.router.navigate(["/side-navbar", "user-details"]);
  }

  public editUser() {
    this.userGroupService.getEditedValues(this.userManagement.userId).subscribe({
      next: (response) => {
        this.setValuesToFields(response.result.User);
        this.editable = true;
        this.viewPage = false;
        this.title = "Edit User";
        console.log('response', response.result.User)
        this.auditEntityChange(response?.result?.User?.cnfgUserGroup[0]?.auditableEntityId,this.userManagement,'Edit');
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.message));
      },
    });
  }

  activeStatus: any;
  public onChange(event): void {
    this.activeStatus = event ? 'Y' : 'N'
    this.isActiveStatus = event;
  }
  public createUser() {
    if (this.userCreationForm.valid && this.isActiveStatus) {
      let groupJson = this.groupJsonArray.filter((item, index, self) => self.indexOf(item) === index);
      let json: any = {
        cnfgUserGroup: groupJson,
        email: this.userCreationForm.value.email,
        userId: this.userCreationForm.value.userId,
        grade: this.userCreationForm.value.grade,
        password: bcrypt.hashSync(this.userCreationForm.value.password, "$2a$10$g6S5Ljco1ULYlrjW3oW9R."),
        phoneNumber: this.userCreationForm.value.phoneNumber,
        userFirstName: this.userCreationForm.value.userFirstName,
        userLastName: this.userCreationForm.value.userLastName,
        accountActive: this.activeStatus,
        accountDeleted: "N",
        homePage:this.landingPage
      }
      this.btnDisable = true;
      this.userGroupService.createUser(json).subscribe(
        (res) => {
          this.btnDisable = false;
          this.router.navigate(["/side-navbar", "user-details"]);
          this.ewsNotificationService.showNotification(this.userGroupService.getLangVal('user.management.user.is.created'));
          this.viewPage = true;
        },
        err => {
          if (err.status == 412) {
            this.ewsNotificationService.showErrorNotification(err.error.errorMsg);
          } else {
            this.ewsNotificationService.showErrorNotification(this.userGroupService.getLangVal('user.management.user.error.user'));
          }
        },
        () => {

        }
      );
    } else {
      this.userCreationForm.markAllAsTouched();
    }
  }


  /**method sets value to the read access and write accces fields**/
  public setReadWriteAccess(menuItem: CnfgMenu): CnfgMenu {
    switch (menuItem.access) {
      case 'R': menuItem.hasReadAccess = true;
        menuItem.hasWriteAccess = false;
        return menuItem;
      case 'W': menuItem.hasReadAccess = false;
        menuItem.hasWriteAccess = true;
        return menuItem;
      case 'RW': menuItem.hasReadAccess = true;
        menuItem.hasWriteAccess = true;
        return menuItem;
      default: menuItem.hasReadAccess = false;
        menuItem.hasWriteAccess = false;
        return menuItem;
    }
  }
public landingPage:any
  /**set values to all fields**/
  public setValuesToFields(user: UserManagement) {
    this.userCreationForm.controls['userId'].setValue(user.userId);
    this.userCreationForm.controls['userFirstName'].setValue(user.userFirstName);
    this.userCreationForm.controls['userLastName'].setValue(user.userLastName);
    this.userCreationForm.controls['grade'].setValue(user.grade);
    this.userCreationForm.controls['phoneNumber'].setValue(user.phoneNumber);
    this.isActiveStatus = user?.accountActive == 'Y' ? true : false;
    this.activeStatus = user?.accountActive;
    this.userCreationForm.controls['email'].setValue(user.email);
    if(this.isEditable){
      this.auditEntityChange(user?.cnfgUserGroup[0]?.auditableEntityId,user,'Edit');
    }



    user.cnfgUserGroup.forEach((element: any, index: any) => {
      this.groupJsonArray.push({
        groupId: element.groupId,
      })
      this.landingPage=element.landingPage;
    })

    if (user.cnfgUserGroup.length == 1) {
      this.loadAccessGroupManagement(user);
    }
    if (user.cnfgUserGroup.length == 2) {
      this.loadAccessGroupManagement(user);
    }
    if (user.cnfgUserGroup.length == 3) {
      this.loadAccessGroupManagement(user);
    }
    if (user.cnfgUserGroup.length == 4) {
      this.loadAccessGroupManagement(user);
    }
    if (user.cnfgUserGroup.length == 5) {
      this.loadAccessGroupManagement(user);
    }
    if (user.cnfgUserGroup.length == 6) {
      this.loadAccessGroupManagement(user);
    }
    this.selectedGroup = user.cnfgUserGroup;
    this.userHistoryList(user.userId);
  }

  public loadAccessGroupManagement(user: any): void {
    this.groupName = user?.cnfgUserGroup[0]?.groupName;
    this.groupMenu1 = true;
    this.accessMenuGridData = user?.cnfgUserGroup[0]?.cnfgMenu.map(menuItem => {
      return this.setReadWriteAccess(menuItem);
    });
    this.groupName2 = user?.cnfgUserGroup[1]?.groupName;
    this.groupMenu2 = user?.cnfgUserGroup?.length > 1 ? true : false;
    this.accessMenuGridData2 = user?.cnfgUserGroup[1]?.cnfgMenu.map(menuItem => {
      return this.setReadWriteAccess(menuItem);
    });
    this.groupName3 = user?.cnfgUserGroup[2]?.groupName;
    this.groupMenu3 = user?.cnfgUserGroup?.length > 2 ? true : false;
    this.accessMenuGridData3 = user?.cnfgUserGroup[2]?.cnfgMenu.map(menuItem => {
      return this.setReadWriteAccess(menuItem);
    });
    this.groupName4 = user?.cnfgUserGroup[3]?.groupName;
    this.groupMenu4 = user?.cnfgUserGroup?.length > 3 ? true : false;
    this.accessMenuGridData4 = user?.cnfgUserGroup[3]?.cnfgMenu.map(menuItem => {
      return this.setReadWriteAccess(menuItem);
    });
    this.groupName5 = user?.cnfgUserGroup[4]?.groupName;
    this.groupMenu5 = user?.cnfgUserGroup?.length > 4 ? true : false;
    this.accessMenuGridData5 = user?.cnfgUserGroup[4]?.cnfgMenu.map(menuItem => {
      return this.setReadWriteAccess(menuItem);
    });
    this.groupName6 = user?.cnfgUserGroup[5]?.groupName;
    this.groupMenu6 = user?.cnfgUserGroup?.length > 5 ? true : false;
    this.accessMenuGridData6 = user?.cnfgUserGroup[5]?.cnfgMenu.map(menuItem => {
      return this.setReadWriteAccess(menuItem);
    });
  }

  public loadEmployeeGradeList() {
    this.userGroupService.getEemployeeGradeList().subscribe(
      res => {
        this.employeeGradeList = res.result;
      },
      err => {
      },
      () => {

      });
  }

  public hasRoles(roles) {
    return new JwtTokenService().hasRoles(roles);
  }


  public employeeIDChange(): void {
    this.userCreationForm.patchValue({
      userId: this.userCreationForm.value.userId?.trim()
    })
    if (!this.isDuplicateName) {
      this.autoUsedID = this.userCreationForm.value.userId?.trim();
    }
  }

  public numberOnly(event): boolean {
    const charCode = (event.which) ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  public getAllUsers() {
    this.userGroupService.getAllUsers().subscribe(
      (res: any) => {
        res.result.forEach((element: any) => {
          this.uniqueUserName.push(element.userId?.trim());
        });
      });
  }

  public checkUniqueName(e: any): void {
    if (!this.uniqueUserName.includes(e.target.value?.trim())) {
      this.isDuplicateName = false;
      this.btnDisable = false;
    } else {
      this.isDuplicateName = true;
      this.btnDisable = true;
      this.autoUsedID = null;
    }
  }

  public clearGroup(): void {
    this.userCreationForm.controls['auditableEntityString'].reset();
    this.userCreationForm.controls['auditableEntityId'].reset();
    this.userCreationForm.controls['auditableEntity'].reset();
   
    this.groupJsonArray = [];
   this.groupListAllEmpty();
    this.groupMenu1 = false;
    this.groupMenu2 = false;
    this.groupMenu3 = false;
    this.groupMenu4 = false;
    this.groupMenu5 = false;
    this.groupMenu6 = false;
    this.accessMenuGridData = [];
    this.accessMenuGridData2 = [];
    this.accessMenuGridData3 = [];
    this.accessMenuGridData4 = [];
    this.accessMenuGridData5 = [];
    this.accessMenuGridData6 = [];
    this.isEditable = false;
  }

  isEditable = false;

  public hasWritePermission() {
    let roles = ["ROLE_USER_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public auditableEntityDetails: any;
  public auitableEntityGetAll(): void {
    this.userGroupService.auitableEntityGetAll().subscribe({
      next: (response) => {
        this.auditableEntityDetails = response.result;
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.message));
      },
    });
  }

public groupListAllEmpty():void{
  this.userCreationForm.controls['cnfgUserGroup'].reset();
  this.userCreationForm.controls['cnfgUserGroup2'].reset();
  this.userCreationForm.controls['cnfgUserGroup3'].reset();
  this.userCreationForm.controls['cnfgUserGroup4'].reset();
  this.userCreationForm.controls['cnfgUserGroup5'].reset();
  this.userCreationForm.controls['cnfgUserGroup6'].reset();
  this.groupList1 = [];
  this.groupList2 = [];
  this.groupList3 = [];
  this.groupList4 = [];
  this.groupList5 = [];
  this.groupList6 = [];
 
}

  public auditEntityChange(entityID, user, type: string): void {
    console.log('entityID', entityID)
    this.isLoading = true;
    let auditEntity
    if (type == 'Edit') {
      auditEntity = this.auditableEntityDetails.find((audit: any) => audit?.auditableEntityId === entityID);
    } else {
      auditEntity = this.auditableEntityDetails.find((audit: any) => audit?.auditableEntity === entityID);
    }
    this.userCreationForm.patchValue({
      auditableEntityString: auditEntity?.auditableEntityString,
      auditableEntityId: auditEntity?.auditableEntityId,
      auditableEntity: auditEntity?.auditableEntity,
    });
    this.groupListAllEmpty();
    this.userGroupService.auitableEntityID(auditEntity?.auditableEntityId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.isLoading = false;
          this.roleBasedMenuList = JSON.parse(JSON.stringify(response?.result));
          this.groupList1 = response?.result;
          this.groupList2 = response?.result;
          this.groupList3 = response?.result;
          this.groupList4 = response?.result;
          this.groupList5 = response?.result;
          this.groupList6 = response?.result;
          if (user) {
            this.loadGroupAll(user);
          }
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.message));
      },
    });
  }

  public loadGroupAll(response) {
    this.userCreationForm.patchValue({
      cnfgUserGroup: response?.cnfgUserGroup[0]?.groupId,
      cnfgUserGroup2: response?.cnfgUserGroup[1]?.groupId,
      cnfgUserGroup3: response?.cnfgUserGroup[2]?.groupId,
      cnfgUserGroup4: response?.cnfgUserGroup[3]?.groupId,
      cnfgUserGroup5: response?.cnfgUserGroup[4]?.groupId,
      cnfgUserGroup6: response?.cnfgUserGroup[5]?.groupId,
      auditableEntity: response?.cnfgUserGroup[0]?.auditableEntity,
      auditableEntityId: response?.cnfgUserGroup[0]?.auditableEntityId,
      auditableEntityString: response?.cnfgUserGroup[0]?.auditableEntityString,
    });
    this.isEditable = true;
  }

  userHistoryDetails: any;
  public userHistoryList(userId): void {
    this.isHistoryLoading = true;
    this.userGroupService.userHistoryList(userId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.userHistoryDetails = response?.result;
          this.isHistoryLoading = false;
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.message));
        this.isHistoryLoading = false;
      },
    });
  }
  
  public showTooltip(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir.toggle(element);
    } else {
      this.tooltipDir.hide();
    }
  }

}
