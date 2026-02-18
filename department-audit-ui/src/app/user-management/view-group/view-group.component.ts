import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UserGroupService } from '../services/user-group.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';


@Component({
  selector: 'grc-view-group',
  templateUrl: './view-group.component.html',
  styleUrls: ['./view-group.component.scss']
})
export class ViewGroupComponent implements OnInit {
  editable: any;
  viewPage: any;
  columList: any = []
  menuNamesList: any = []
  group: any;
  user: any;
  moduleName: any;
  inputParams: any = [];
  assignMenu: any = []
  groupName: string;
  landingPage: any;
  maxGridWidth: string;
  rolename: any;
  auditableEntityString: any = '';
  auditableEntity: any = '';
  auditableEntityID: any = '';
  public minGridHeight = "125px";
  public hasWriteAccess = false;
  public loading: boolean = false;
  public skip = 0;
  public pageSize = 10;
    @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  constructor(private groupService: UserGroupService, private router: Router,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute) {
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
      this.hasWritePermission();
      this.group = this.groupService.group
      console.log(this.group)
      let grsplit = this.group.groupName.split('-')
      console.log(grsplit)
      this.user = grsplit[2];
      this.landingPage = this.group.landingPage
      this.moduleName = grsplit[0];
      this.rolename = grsplit[1];
      this.auditableEntityString =this.group.auditableEntityString;
      this.auditableEntity = this.group.auditableEntity;
      this.auditableEntityID = this.group.auditableEntityId;
      this.groupName = this.group.groupName;
      this.assignMenu = [{ module: 'ERM' }]
      console.log(this.group)
      this.setData();
      this.groupHistoryList();
    }
  }
  
  groupHistoryDetails: any;
  public isHistoryLoading = false;

  public showTooltip(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir.toggle(element);
    } else {
      this.tooltipDir.hide();
    }
  }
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

  setData() {
    this.landingPage = this.group.landingPage
    let grsplit = this.group.groupName.split('-')
    this.group.cnfgMenu.forEach((element: any) => {
      if (element.subMenuName.includes('@')) {
        let spstr = element.subMenuName.split('@')
        element.tag = spstr[1]
      } else {
        element.tag = 'Common'
      }
    })
    this.groupName = this.group.groupName;
    this.moduleName = grsplit[0];
    this.columList = []
    this.inputParams = this.group.cnfgMenu;
    this.assignMenu = [{ module: 'ERM' }]
    this.viewtemplate()
  }
  viewtemplate() {
    this.groupService.withTag().subscribe((res: any) => {
      res['result'].forEach((ele: any) => {
        if (ele.menuName == this.landingPage) {
          ele.elLandingPage = true;
          ele.landingPage = true;
        }
        ele['tagdetails'].forEach((element: any) => {
          this.columList.push(element)
          if (element.subMenuName.includes('@')) {
            let spstr = element.subMenuName.split('@')
            element.tag = spstr[1]
          } else {
            element.tag = 'Common'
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
      let otherModule: any = []
      resultMenu.forEach((ele: any) => {
        otherModule.push(ele)
      })
      this.menuNamesList = otherModule;
    })
  }

  public hasWritePermission() {
    let roles = ["ROLE_GROUP_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  editGroup() {
    this.groupService.group = this.group;
    this.router.navigate(["/side-navbar", "edit-group"], {
      queryParams: {
        editable: true,
        viewPage: false
      }
    })
  }

  cancel(): void {
    this.router.navigate(["/side-navbar", "group-details"])
  }

}
