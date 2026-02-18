import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { UserGroupService } from '../services/user-group.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'ews-group-creation',
  templateUrl: './group-creation.component.html',
  styleUrls: ['./group-creation.component.scss']
})
export class GroupCreationComponent implements OnInit {

  moduleList: any = [{ name: 'Audit Management', value: 'Audit' }, { name: 'Enterprise Risk Management', value: 'ERM' }];
  roleList: any = ['Admin', 'Maker', 'Checker', 'Viewer', 'Approver', 'Admin-Viewer'];
  selectedModule: any = [];
  selectRole: any = '';
  depList: any;
  selectDep: any = '';
  auditableEntityDetails: any;
  auditableEntityString: any = '';
  auditableEntity: any = '';
  auditableEntityID: any = '';
  groupName: any = '';
  groupDesc: any = '';
  group: any;
  loginDisable: boolean = false
  accessMenuGridData: any = [];
  columList: any = [];
  orgcolumList: any;
  gridData: any = [];
  menuNamesList: any = [];
  reportMenuList: any = [];
  userGroupMenu: any = [];
  assignMenu: any;
  inputParams: any = [];
  loginCreateDisable: boolean = false
  showDeleteConfirmationDialog: boolean = false;
  maxGridWidth: string;
  public minGridHeight = "250px";
  public isShowAssignTable = false;
  notificationMessage: string;
  public hasWriteAccess: boolean = false;

  constructor(private groupService: UserGroupService, private router: Router, private ewsNotificationService: EwsNotificationService) {
    this.getScreenSize()
  }
  ngOnInit(): void {
    this.hasWritePermission();
    this.loadMenu();
    this.withTag();
    this.loadGetAllDepartment();
    this.auitableEntityGetAll();
  }

  @HostListener('window:resize', ['$event'])
  public getScreenSize(event?) {
    let width = window.innerWidth;
    this.maxGridWidth = width - 110 + "px";
  }

  assignModuleValue: any
  onSelectModule(eve) {
    this.assignMenu = [
      { module: eve.value }
    ]
    this.assignModuleValue = eve.value;
    this.assignGrpName();
    if (this.selectedModule) {
      this.isAssingnModule = false;
    }
  }



  private originalAuditableEntityDetails: Array<{ auditableEntity: string;[k: string]: any }> | null = null;
  public selectedAuditableEntity: any = null;
  onSelectRole(val) {
    if (this.originalAuditableEntityDetails === null) {
      this.originalAuditableEntityDetails = Array.isArray(this.auditableEntityDetails)
        ? [...this.auditableEntityDetails]
        : [];
    }
    this.auditableEntity = null;
    const source = this.originalAuditableEntityDetails;
    if (this.selectRole) {
      this.isAssingnRole = false;
      if (this.selectRole == 'Admin') {
        const wanted = ["Information Technology", "Internal Audit Office"];
        const matches = source.filter(item => wanted.includes(item.auditableEntity));
        this.auditableEntityDetails = matches;
      } else if (this.selectRole == 'Maker' || this.selectRole == 'Approver') {
        const wanted = ["Internal Audit Office"];
        const matches = source.filter(item => wanted.includes(item.auditableEntity));
        this.auditableEntityDetails = matches;
      }
      else if (this.selectRole == 'Checker' || this.selectRole == 'Viewer' || this.selectRole == 'Admin-Viewer') {
        // const matches = source.filter(item => item.auditableEntity !== "Information Technology");
        this.auditableEntityDetails = source;
      } 
      else {
        this.auitableEntityGetAll(this.selectRole);
      }
    }
    this.assignGrpName();
  }





  onSelectDept(val) {
    this.assignGrpName();
  }

  onSelectAuitableEntity(val) {
    let auditableEntityValue = this.auditableEntityDetails.find((ele: any) => ele.auditableEntity == val);
    console.log(auditableEntityValue)
    this.auditableEntityString = auditableEntityValue?.auditableEntityString;
    this.auditableEntityID = auditableEntityValue?.auditableEntityId;
    this.groupName = this.assignModuleValue + '-' + this.selectRole + '-' + auditableEntityValue?.auditableEntity;
    if (this.auditableEntity) {
      this.isAuditableEntityString = false;
    }
  }

  assignGrpName() {
    this.groupName = this.assignModuleValue + '-' + this.selectRole + '-' + this.auditableEntity
  }

  public isAssingnModule = false;
  public isAssingnRole = false;
  public isGroupDesc = false;
  public isAuditableEntityString = false;

  createGroup() {
    this.loginDisable = true;
    this.setFieldStates();
    if (this.isFormValid()) {
      this.groupService.checkGroupName(this.groupName).subscribe(
        (res: any) => {
          this.loginDisable = false;
          this.handleGroupNameCheckResponse(res);
        },
        (error) => {
          this.loginDisable = false;
        }
      );
    } else {
      this.loginDisable = false;
    }
  }

  isFormValid() {
    return this.auditableEntityString && this.assignModuleValue && this.selectRole && this.groupDesc;
  }

  handleGroupNameCheckResponse(res: any) {
    if (res.message === 'yes') {
      this.isShowAssignTable = false;
      this.ewsNotificationService.showErrorNotification(this.groupService.getLangVal('user.management.group.already.exist'));
    } else {
      this.isShowAssignTable = true;
      this.setFieldStates(false);
    }
  }

  setFieldStates(disableFields: boolean = true) {
    this.isAssingnModule = disableFields ? !this.assignModuleValue : false;
    this.isAssingnRole = disableFields ? !this.selectRole : false;
    this.isGroupDesc = disableFields ? !this.groupDesc : false;
    this.isAuditableEntityString = disableFields ? !this.auditableEntityString : false;
  }


  loadMenu() {
    this.groupService.getAllMenuItems().subscribe((res: any) => {
      this.accessMenuGridData = res.result;
    })
  }

  withTag() {
    this.groupService.withTag().subscribe((res: any) => {
      let userGroup: any = [];
      let reportsMenu: any = [];
      let otherModule: any = []
      console.log("tok", res)
      res.result.forEach((ele: any) => {
        // if (ele.menuName.includes('Reports')) {
        //   ele.tagdetails.forEach((elem: any) => {
        //     reportsMenu.push(elem)
        //   })
        // } else {
        ele.tagdetails.forEach((element: any) => {
          if (element.subMenuName.includes('@')) {
            let spstr = element.subMenuName.split('@')
            element.tag = spstr[1]
          } else {
            element.tag = 'Common'
          }
          if (element.tag == 'ERM' || element.tag == 'Audit') {
            this.columList.push(element)
          } else {
            this.columList.push(element)
          }
        })
        otherModule.push(ele)
        //}
      })
      let resultMenu: any = []
      resultMenu = res['result']
      this.gridData = resultMenu;
      this.menuNamesList = otherModule;
      this.userGroupMenu = userGroup
    })
    this.orgcolumList = JSON.parse(JSON.stringify(this.columList))
  }

  setCheckbox(e, menu, field, fromcheck: any = 'noreport') {
    let reqObj: any = {}
    let menuIds: any = []
    let roleName: any = [];
    this.loginCreateDisable = false;
    if (field.statusWrite || field.statusRead) {
      if (menu.menuName == 'User Details') {
        menu.elLandingPage = true;
        menu.landingPage = false;
      } else if (menu.menuName == 'Dashboard') {
        menu.elLandingPage = true;
        menu.landingPage = false;
      } else if (menu.menuName == 'Create Risk Assessments') {
        menu.elLandingPage = true;
        menu.landingPage = false;
      } else if (menu.menuName == 'Review Risk Assessments') {
        menu.elLandingPage = true;
        menu.landingPage = false;
      } else if (menu.menuName == 'Create Action Plan') {
        menu.elLandingPage = true;
        menu.landingPage = false;
      }


      this.columList.forEach((ele: any, i) => {
        console.log(ele)
        if (ele.menuName == field.menuName && field.statusWrite && ele.access != 'M' && ele.access != 'C') {
          reqObj = {}
          if (field.statusWrite && ele.access == 'R') {
            ele.statusRead = true;
            this.columList[i]['statusRead'] = true;
            ele.raccess = 'RW'
          } else {
            ele.raccess = 'R'
          }
          menuIds.push(ele.menuId)
          roleName.push(ele.roleName)
          reqObj['menuName'] = ele.menuName;
          reqObj['subMenuName'] = ele.subMenuName;
          reqObj['access'] = ele.access;
          // reqObj['tag'] = ele.tag;
          reqObj['menuId'] = ele.menuId;
          reqObj['roleName'] = ele.roleName;
          let checkDup: boolean = true;
          this.inputParams.forEach((element: any) => {
            if (element.menuId == ele.menuId) {
              checkDup = false;
            }
          })
          if (checkDup) {
            this.inputParams.push(reqObj)
          }
        } else if (ele.menuName == field.menuName && field.statusRead && ele.access == field.access) {
          reqObj = {}
          reqObj['menuName'] = ele.menuName;
          reqObj['subMenuName'] = ele.subMenuName;
          reqObj['access'] = ele.access;
          reqObj['menuId'] = ele.menuId;
          // reqObj['tag'] = ele.tag;
          reqObj['roleName'] = ele.roleName;
          this.inputParams.push(reqObj)
        }
      })
    } else {
      if (menu.menuName == 'User Details' && !field.statusRead && field.statusRead != undefined) {
        menu.elLandingPage = true;
        menu.landingPage = false;
      } else if (menu.menuName == 'Create Risk Assessments' && !field.statusRead && field.statusRead != undefined) {
        menu.elLandingPage = true;
        menu.landingPage = false;
      } else if (menu.menuName == 'Dashboard' && !field.statusRead && field.statusRead != undefined) {
        menu.elLandingPage = true;
        menu.landingPage = false;
      } else if (menu.menuName == 'Review Risk Assessments' && !field.statusRead && field.statusRead != undefined) {
        menu.elLandingPage = true;
        menu.landingPage = false;
      } else if (menu.menuName == 'Create Action Plan' && !field.statusRead && field.statusRead != undefined) {
        menu.elLandingPage = true;
        menu.landingPage = false;
      }
      let rearrange = []
      let menuId = '';
      this.inputParams.forEach((ele: any) => {
        if (ele.menuName == field.menuName) {
          if (field.access == 'R' && ele.access == 'W') {
            menuId = ele.menuId;
            ele.statusWrite = false;
          } else if (field.access == 'W' && ele.access == 'R') {
            rearrange.push(ele)
          }
        } else if (ele.menuName == field.menuName) {
          rearrange.push(ele)
        } else {
          rearrange.push(ele)
        }

        if (menuId != '') {
          this.columList.forEach((ele: any) => {
            if (ele.menuId == menuId) {
              ele.statusWrite = false
            }
          })
        }
      })
      this.inputParams = rearrange;
      if (e.target.checked == false && (field.access == 'R' || field.access == 'W')) {
        this.inputParams = this.inputParams.filter((obj: any) => obj.menuId !== field.menuId);
      }
    }
  }

  setLandingPage(e, data) {
    if (e.target.checked) {
      this.loginCreateDisable = false;
    } else {
      this.loginCreateDisable = true;
    }
    this.menuNamesList.forEach((ele: any) => {
      if (ele.menuName == data.menuName) {
        data.landingPage = data.landingPage ? true : false;
      } else {
        ele.landingPage = false;
      }
    })
  }

  createGroup_m() {
    let landingPage = ''
    this.loginCreateDisable = true;
    this.menuNamesList.forEach((ele: any) => {
      if (ele.landingPage) {
        landingPage = ele.menuName
      }
    })
    if (landingPage != '') {
      this.loginCreateDisable = true;
      if (this.selectedModule != 'All Module') {
        this.assignMenu.forEach((ele: any) => {
          this.columList.forEach((element: any) => {
            if (this.selectRole == 'Maker' && element.access == 'M') {
              this.inputParams.push(element)
            }
            if (this.selectRole == 'Approver' && element.access == 'A') {
              this.inputParams.push(element)
            }
          })
        })
        console.log('test', this.assignMenu)
        console.log('test', this.columList)
      }

      console.log(this.inputParams)

      let body = {
        groupDesc: this.groupDesc,
        groupName: this.groupName,
        landingPage: landingPage,
        groupActive: 'Y',
        assignModule: this.assignModuleValue,
        assignRole: this.selectRole,
        auditableEntityString: this.auditableEntityString,
        auditableEntityId: this.auditableEntityID,
        auditableEntity: this.auditableEntity,
        createdBy: sessionStorage.getItem("username"),
        cnfgMenu: this.inputParams
      }
      console.log(body)


      this.groupService.createGroup(body).subscribe((res: any) => {
        // console.log(res)
        this.loginCreateDisable = false;
        if (res['status']) {
          this.notificationMessage = "Group Id: " + res['result']['groupId'] + " , Group Name: " + res['result']['groupName'] + " is created & privileges are assigned successfully"
          this.showDeleteConfirmationDialog = true;
          this.groupService.group = res['result']
        }

      }, err => {
        this.loginCreateDisable = false;
      })
    } else {
      this.loginCreateDisable = true;
      this.ewsNotificationService.showErrorNotification("Please select the any one of the menu and landing page to create the Group")
    }
  }

  cancel() {
    this.router.navigate(["/side-navbar", "group-details"]);
  }

  deleteConfirmationDialogAction(e) {
    this.showDeleteConfirmationDialog = false
    this.viewHandler(this.group)

  }
  public viewHandler(dataItem) {
    this.groupService.group = dataItem;
    this.router.navigate(["/side-navbar", "group-details"])
  }

  public hasWritePermission(): void {
    let roles = ["ROLE_GROUP_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }
  public loadGetAllDepartment(): void {
    this.groupService.getAllDepartment().subscribe((response: any) => {
      this.depList = response.result.filter(res => res.activeFlag == 'Y');
    })
  };

  public auitableEntityGetAll(value?: any): void {
    this.groupService.auitableEntityGetAll().subscribe({
      next: (response) => {
        this.auditableEntityDetails = [];
        console.log(response)
        this.auditableEntityDetails = response.result;
        // if (value == 'Checker' || value == 'Viewer' || value == 'Admin-Viewer') {
        //   const banned = new Set(['Internal Audit Office', 'Information Technology']);
        //   this.auditableEntityDetails = this.auditableEntityDetails.filter(
        //     (ele: any) => !banned.has(ele.auditableEntity)
        //   );

        // }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.message));
      },
    });
  }

}
