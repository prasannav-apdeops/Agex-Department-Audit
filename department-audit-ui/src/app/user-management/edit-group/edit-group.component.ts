import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { UserGroupService } from '../services/user-group.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';

@Component({
  selector: 'grc-edit-group',
  templateUrl: './edit-group.component.html',
  styleUrls: ['./edit-group.component.scss']
})
export class EditGroupComponent implements OnInit {
  // group:any=[]
  editable: any;
  viewPage: any;
  gridData: any = []
  columList: any = []
  menuNamesList: any = []
  orgcolumList: any = []
  group: any;
  selectedReportList: any = [];
  user: any;
  loginCreateDisable = false;
  submoduleList: any = ['STAC', 'Others'];
  moduleName: any;
  rolename: any;
  inputParams: any = [];
  showDeleteConfirmationDialog: boolean = false;
  assignMenu: any = []
  selectedModule: any;
  showMenuList: boolean;
  selectUser: any[];
  selectRole: any;
  groupName: string;
  moduleList: any = ['Audit Management', 'Enterprise Risk Management'];
  roleList: any = ['Maker', 'Approver', 'Viewer', 'Admin'];
  landingPage: any;
  notificationMessage: any;
  userGroupMenu: any = [];
  checked: boolean = false;
  maxGridWidth: string;
  public minGridHeight = "125px";
  selectedSubModule: any;
  reportMenuList: any = [];
  moduleNamed: any;
  hasWriteAccess = false;
  auditableEntityDetails: any;
  auditableEntityString: any = '';
  auditableEntity: any = '';
  auditableEntityID: any = '';
  groupDesc: any = '';
  public skip = 0;
  public pageSize = 10;
  public loading: boolean = false;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;

  constructor(private groupService: UserGroupService, private router: Router,
    private activatedRoute: ActivatedRoute,
    private ewsNotificationService: EwsNotificationService) {
    this.activatedRoute.queryParams.subscribe(params => {
      this.editable = params["editable"] ? JSON.parse(params["editable"]) : null;
      this.viewPage = params["viewPage"] ? JSON.parse(params["viewPage"]) : null;

    });
    this.getScreenSize()

  }
  @HostListener('window:resize', ['$event'])
  public getScreenSize() {
    let width = window.innerWidth;
    this.maxGridWidth = width - 110 + "px";
  }

  ngOnInit(): void {
    this.hasWritePermission();
    if (this.groupService.group) {
      this.group = JSON.parse(JSON.stringify(this.groupService.group))
      this.setData()
      this.auitableEntityGetAll();
      this.groupHistoryList();
    }

  }
  setData() {
    this.landingPage = this.group.landingPage
    this.groupName = this.group.groupName;
    console.log(this.group)
    this.selectedModule = this.group.assignModule;
    this.selectRole = this.group.assignRole;
    this.auditableEntityString = this.group.auditableEntityString;
    this.auditableEntity = this.group.auditableEntity;
    this.auditableEntityID = this.group.auditableEntityId;
    this.groupDesc = this.group.groupDesc;
    this.columList = []
    this.inputParams = this.group.cnfgMenu;
    this.assignMenu = [{ module: 'ERM' }]
    this.viewtemplate()
  }

  onSelectAuitableEntity(val) {
    this.groupName = this.selectedModule + '-' + this.selectRole + '-' + this.auditableEntityString
    '-' + this.auditableEntity;
    let auditableEntityValue = this.auditableEntityDetails.find((ele: any) => ele.auditableEntityString == val);
    this.auditableEntity = auditableEntityValue?.auditableEntity;
    this.auditableEntityID = auditableEntityValue?.auditableEntityId;
  }

  viewtemplate() {
    this.groupService.withTag().subscribe((res: any) => {
      console.log(res);
      res['result'].forEach((ele: any) => {
        ele['tagdetails'].forEach((element: any) => {
          this.columList.push(element)
          if (element.subMenuName.includes('@')) {
            let spstr = element.subMenuName.split('@')
            element.tag = spstr[1]
          } else {
            element.tag = 'Common'
          }
          if (element.access == 'R' && ele.menuName == 'User Details') {
            ele.elLandingPage = true;
            ele.landingPage = false;
          } else if (element.access == 'R' && ele.menuName == 'Dashboard') {
            ele.elLandingPage = true;
            ele.landingPage = false;
          } else if (element.access == 'R' && ele.menuName == 'Create Risk Assessments') {
            ele.elLandingPage = true;
            ele.landingPage = false;
          }
          else if (element.access == 'R' && ele.menuName == 'Review Risk Assessments') {
            ele.elLandingPage = true;
            ele.landingPage = false;
          }
          else if (element.access == 'R' && ele.menuName == 'Create Action Plan') {
            ele.elLandingPage = true;
            ele.landingPage = false;
          }
          if (ele.menuName == this.landingPage) {
            ele.elLandingPage = true;
            ele.landingPage = true;
          }
        })

      })
      this.inputParams.forEach((ele: any) => {
        this.columList.forEach((element: any) => {
          if (ele.menuId == element.menuId && element.access == 'R') {
            element.statusRead = true;
          }
          if (ele.menuId == element.menuId && element.access == 'W') {
            element.statusWrite = true;
          }
        })
      })
      let resultMenu: any = []
      resultMenu = res['result']
      resultMenu.forEach((ele: any) => {
        this.columList.forEach((element: any) => {
          // if(element.menuName==ele.menuName){
          // ele.elLandingPage=true;
          if (element.menuName == ele.menuName && ele.menuName == 'Alert Inbox & Workflow') {
            ele.elLandingPage = true;
            // ele.landingPage=false;
          } else if (element.menuName == ele.menuName && ele.menuName == 'Dashboard UNIFIED') {
            ele.elLandingPage = true;
            // ele.landingPage=false;
          }
          // }
        })
      })
      this.gridData = resultMenu;
      let userGroup: any = [];
      let otherModule: any = []
      let reportsMenu = []
      this.gridData = resultMenu;
      resultMenu.forEach((ele: any) => {
        // if (ele.menuName.includes('Register') || ele.menuName.includes('Analytics')) {
        //   otherModule.push(ele)
        // }
        otherModule.push(ele)

      })

      console.log(this.selectedReportList)
      this.inputParams.forEach((ele: any) => {
        if (ele.menuName == 'User Details') {
          this.checked = false;
        } else if (ele.menuName == 'Group Details') {
          this.checked = true;
        }
      })
      this.menuNamesList = otherModule;
      this.userGroupMenu = userGroup;

      console.log(resultMenu)
    })
    this.orgcolumList = JSON.parse(JSON.stringify(this.columList))

  }
  onSelectModule(e) {
    let checkModule = []

    this.selectedModule = [e];
    this.showMenuList = false;
    if (this.selectUser && this.selectedModule && this.selectRole) {
      this.groupName = this.selectUser + '-' + this.selectedModule[0] + '-' + this.selectRole
    }
  }
  onSelectRole(e) {

    if (this.selectUser && this.selectedModule && this.selectRole) {
      this.groupName = this.selectUser + '-' + this.selectedModule[0] + '-' + this.selectRole
    }
  }
  onSelectUser(e) {

    if (this.selectUser && this.selectedModule && this.selectRole) {
      this.groupName = this.selectUser + '-' + this.selectedModule[0] + '-' + this.selectRole
    }
  }
  createGroup_m() {
    let check: boolean = false
    this.loginCreateDisable = true;

    this.inputParams.forEach((ele: any) => {
      if (ele.access == 'M' || ele.access == 'C') {
        check = true;
      }
    })
    if (!check) {
      this.assignMenu.forEach((ele: any) => {
        this.columList.forEach((element: any) => {
          if (ele.module == element.tag && this.selectRole == 'Maker' && element.access == 'M') {
            this.inputParams.push(element)
          }
          if (ele.module == element.tag && this.selectRole == 'Checker' && element.access == 'C') {
            this.inputParams.push(element)
          }
        })
      })
    }
    let landingPage = ''
    this.menuNamesList.forEach((ele: any) => {
      if (ele.landingPage) {
        landingPage = ele.menuName
      }
    })
    this.group.landingPage = landingPage;
    if (this.selectRole == 'Admin' && this.selectedModule == 'All Module') {
      let removemakerChecker: any = []
      this.inputParams.forEach((ele: any) => {
        if (ele.access != 'M' && ele.access != 'C') {
          removemakerChecker.push(ele)
        }
      })
      this.inputParams = removemakerChecker
    } else if (this.selectRole == 'Maker' && this.selectedModule == 'All Module') {
      let removemakerChecker: any = []
      this.inputParams.forEach((ele: any) => {
        if (ele.access != 'C') {
          removemakerChecker.push(ele)
        }
      })
      this.inputParams = removemakerChecker
    } else if (this.selectRole == 'Checker' && this.selectedModule == 'All Module') {
      let removemakerChecker: any = []
      this.inputParams.forEach((ele: any) => {
        if (ele.access != 'M') {
          removemakerChecker.push(ele)
        }
      })
      this.inputParams = removemakerChecker
    } else if (this.selectRole == 'Viewer' && this.selectedModule == 'All Module') {
      let removemakerChecker: any = []
      this.inputParams.forEach((ele: any) => {
        if (ele.access != 'M' && ele.access != 'C') {
          removemakerChecker.push(ele)
        }
      })
      this.inputParams = removemakerChecker
    }
    let reVolveReport = [];
    this.inputParams.forEach((ele: any) => {
      if (!ele.roleName.includes('ROLE_REPORTS')) {
        reVolveReport.push(ele)
      }
    })
    this.inputParams = reVolveReport;
    this.selectedReportList.forEach((ele: any) => {
      ele.tagdetails.forEach((elem: any) => {
        if (elem.statusRead) {
          this.inputParams.push(elem)
        }
      })
    })
    let removedunwanted = []
    this.inputParams.forEach((ele: any) => {
      if (ele.menuId != 206) {
        removedunwanted.push(ele)
      }
    })
    this.inputParams = removedunwanted;
    let body = {
      groupId: this.group.groupId,
      groupName: this.groupName,
      groupDesc: this.groupDesc,
      landingPage: landingPage,
      groupActive: this.group.groupActive,
      assignModule: this.selectedModule,
      assignRole: this.selectRole,
      auditableEntityString: this.auditableEntityString,
      auditableEntityId: this.auditableEntityID,
      auditableEntity: this.auditableEntity,
      // createdBy: this.group.createdBy,
      // createdDate: this.group.createdDate,
      cnfgMenu: this.inputParams,
    }
    console.log(body)
    if (landingPage != '') {
      this.groupService.updateGroup(body).subscribe((res: any) => {
        this.loginCreateDisable = false;
        if (res['status']) {
          this.notificationMessage = "Group Id: " + res['result']['groupId'] + " , Group Name: " + res['result']['groupName'] + " has been updated successfully"
          this.groupService.group = res['result']
          this.showDeleteConfirmationDialog = true;
        }
      }, err => {
        this.loginCreateDisable = false;

      })
    } else {
      this.loginCreateDisable = true;
      this.ewsNotificationService.showErrorNotification("Please select the any one of the menu and landing page to create the Group")
    }
  }
  setCheckbox(e, menu, field, fromcheck: any = 'noreport') {
    console.log(e.target.checked, field)
    let reqObj: any = {}
    let menuIds: any = []
    let roleName: any = []
    if (field.statusWrite || field.statusRead) {
      if (menu.menuName == 'User Details') {
        menu.elLandingPage = false;
        menu.landingPage = false;
      } else if (menu.menuName == 'Create Action Plan') {
        menu.elLandingPage = true;
        menu.landingPage = false;
      } else if (menu.menuName == 'Dashboard') {
        menu.elLandingPage = true;
        menu.landingPage = false;
      }
      else if (menu.menuName == 'Create Risk Assessments') {
        menu.elLandingPage = true;
        menu.landingPage = false;
      }
      else if (menu.menuName == 'Review Risk Assessments') {
        menu.elLandingPage = true;
        menu.landingPage = false;
      }

      this.columList.forEach((ele: any, i) => {
        if (ele.menuName == field.menuName && ele.tag == field.tag && field.statusWrite && ele.access != 'M' && ele.access != 'C') {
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

        } else if (ele.menuName == field.menuName && ele.tag == field.tag && field.statusRead && ele.access == field.access) {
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
      let rearrange = []
      let menuId = '';
      if (menu.menuName == 'User Details' && !field.statusRead && field.statusRead != undefined) {
        menu.elLandingPage = false;
        menu.landingPage = false;
      } else if (menu.menuName == 'Create Risk Assessments' && !field.statusRead && field.statusRead != undefined) {
        menu.elLandingPage = false;
        menu.landingPage = false;
      } else if (menu.menuName == 'Dashboard' && !field.statusRead && field.statusRead != undefined) {
        menu.elLandingPage = false;
        menu.landingPage = false;
      } else if (menu.menuName == 'Review Risk Assessments' && !field.statusRead && field.statusRead != undefined) {
        menu.elLandingPage = false;
        menu.landingPage = false;
      } else if (menu.menuName == 'Create Action Plan' && !field.statusRead && field.statusRead != undefined) {
        menu.elLandingPage = false;
        menu.landingPage = false;
      }
      this.inputParams.forEach((ele: any) => {
        if (ele.tag == field.tag && ele.menuName == field.menuName) {
          if (field.access == 'R' && ele.access == 'W') {
            menuId = ele.menuId;
            ele.statusWrite = false;
          } else if (field.access == 'W' && ele.access == 'R') {
            rearrange.push(ele)
          }
        } else if (ele.tag != field.tag && ele.menuName == field.menuName) {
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
    console.log(this.columList)
    console.log(this.inputParams)
    if (fromcheck == 'reports') {
      this.reportschecktheall(field)
    }

  }

  reportschecktheall(field) {

    if (field.roleName.includes('_ALL_')) {
      let tagDetails = field.tag;
      this.selectedReportList.forEach((ele: any) => {
        ele.tagdetails.forEach((elem: any) => {
          if (!elem.roleName.includes('_ALL_') && elem.tag == field.tag) {
            elem.allSelected = field.statusRead ? true : false;
          }
          if (tagDetails == elem.tag) {
            elem.statusRead = field.statusRead;

          }
        })
      })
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
  public viewHandler(dataItem) {
    this.groupService.group = dataItem;
    this.router.navigate(["/side-navbar", "group-details"])
  }
  cancel() {
    // this.group=JSON.parse(JSON.stringify(this.groupService.group))
    // this.setData();
    this.router.navigate(["/side-navbar", "group-details"]);

  }
  deleteConfirmationDialogAction(e) {
    this.showDeleteConfirmationDialog = false
    this.viewHandler(this.group)

  }
  openActiveStatue() {
    // this.checked=e;
    console.log(this.userGroupMenu)
    if (this.checked) {
      this.userGroupMenu.forEach((ele: any) => {
        ele['tagdetails'].forEach((element: any) => {
          this.columList.push(element)

          if (element.subMenuName.includes('@')) {
            let spstr = element.subMenuName.split('@')
            element.tag = spstr[1]
          } else {
            element.tag = 'Common'
          }
          let reqObj = {}
          reqObj['menuName'] = element.menuName;
          reqObj['subMenuName'] = element.subMenuName;
          reqObj['access'] = element.access;
          reqObj['menuId'] = element.menuId;
          // reqObj['tag'] = element.tag;
          reqObj['roleName'] = element.roleName;
          let checkDup: boolean = true;
          this.inputParams.forEach((test: any) => {
            if (test.menuId == element.menuId) {
              checkDup = false;
            }
          })
          if (checkDup) {
            this.inputParams.push(reqObj)
          }
        })

      })

      this.columList.forEach((ele: any) => {
        if (ele.access == 'R') {
          ele.statusRead = true;
        } else {
          ele.statusWrite = true;

        }
      })
    } else {
      let rearrangCol: any = []
      let rearrange: any = []
      let menuNameList: any = []
      this.userGroupMenu.forEach((ele: any) => {
        menuNameList.push(ele.menuName)
      })

      this.inputParams.forEach((element: any) => {
        if (!menuNameList.includes(element.menuName)) {
          rearrange.push(element)
        }
      })

      this.inputParams = rearrange

      this.columList.forEach((element: any) => {
        if (!menuNameList.includes(element.menuName)) {
          rearrangCol.push(element)
        }
      })

      this.columList
      this.columList = rearrangCol
    }
  }
  public hasWritePermission() {
    let roles = ["ROLE_GROUP_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public auitableEntityGetAll(): void {
    this.groupService.auitableEntityGetAll().subscribe({
      next: (response) => {
        console.log(response)
        this.auditableEntityDetails = response.result;
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.message));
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
  public groupHistoryDetails: any;
  public isHistoryLoading = false;
  public groupHistoryList(): void {
    this.isHistoryLoading = true;
    this.groupService.groupHistoryList(this.group?.groupId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.groupHistoryDetails = response.result;
          this.isHistoryLoading = false;
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.message));
        this.isHistoryLoading = false;
      },
    });
  }

}
