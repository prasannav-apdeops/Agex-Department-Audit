import { Component, OnInit, ViewChild, TemplateRef, Output, EventEmitter, Input } from '@angular/core';
import { WelcomeService } from '../services/welcome.service';
import { SharedService } from '../services/shared.service';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { JwtHelperService } from '@auth0/angular-jwt';
import { TranslateService } from '@ngx-translate/core';
import { MessageService } from '@progress/kendo-angular-l10n';
import { GridTranslationService } from '../services/grid-translation.service';

@Component({
  selector: 'ews-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  //public selectedMenu;
  //@Output() selectedMenu = new EventEmitter<any>();
  @Input() sharedData;
  @Output() selectedMenu = new EventEmitter();
  listItems = [
    {
      text: "عربى",
      value: "ar"
    },
    {
      text: "English",
      value: "en"
    }];
  settingsItems: any[] = [{
    items: [
      {
        text: 'User Management',
        items: []
      },
      // {
      //   text: 'Master',
      //   items: []
      // }
    ]
  }]

  public showUsermanagement: boolean = false;
  public showAlertInbox: boolean = false;
  public showNotifications: boolean = false;
  public showSettingsItems: boolean = true;
  public currentMenu: string;

  public show = false;
  public langName = 'عربى';
  langVal = 'en';
  profile: any = ['Logout'];
  profileName: string = sessionStorage.getItem("username");
  public showCompliance: boolean = false;
  public showComplianceMgmt: boolean = false;
  public showEnterpriseMgmt: boolean = false;
  public showBusinessContMgmt: boolean = false;
  public incidentMgmt: boolean = false;
  public vendorManagement: boolean = false;
  public riskMgmt: boolean = false;
  public policyMgmt: boolean = false;
  public thirdPartyRiskMgmt: boolean = false;
  public auditManagement: boolean = false;
  public activeRoleMenu: any;
  public arrayOfRoles: any;
  public activeRoles: any = [];
  public finalActiveRoles: any = [];
  public userDetailsMenu: any;
  public isUserManagement = false;
 public UserIcon : boolean = false;

  @ViewChild('settingsDropdown', { static: true })
  public settingsTemplate: TemplateRef<any>;

  constructor(private authService: AuthService, private router: Router, private sharedService: SharedService,
    private translate: TranslateService, private messages: MessageService) {
    translate.setDefaultLang('en');
    translate.addLangs(['en', 'ar']);
    const browserLang: any = translate.getBrowserLang();
    translate.use(browserLang.match(/en|ar/) ? browserLang : 'en');
    const gridTranslate = <GridTranslationService>this.messages;
    gridTranslate.language = 'en';

  }





  ngOnInit(): void {
    this.currentMenu = "ERM";
    this.changeLog('ERM')
    const template = this.settingsTemplate;
    this.settingsItems[0].template = template;
    let settingsMenu = this.settingsItems
    this.userDetailsMenu = settingsMenu;
    this.authService.activeRoles.subscribe((element: any) => {
      this.activeRoleMenu = element == null ? sessionStorage.getItem('activeRoles')?.split(',') : element;
      let arrayOfRoles = this.activeRoleMenu;
      arrayOfRoles = arrayOfRoles;
      this.arrayOfRoles = arrayOfRoles;
    });
    this.restrictUserAccessToMenuItems();
  }

  public onSettingsItemClick(item): void {

  }
  // public onLangaugeClick(lang) {
  //   if (lang == 'عربى') {
  //     this.router.navigate(['/side-navbar', "ctrl-library-arabic"]);
  //   } else if (lang == 'English') {
  //     this.router.navigate(['/side-navbar', "analytics"]);
  //   }
  // }

  public onProfileItemClick(item): void {
    this.translate.use('en');
    this.sharedService.updateLangValue('en');
    const gridTranslate = <GridTranslationService>this.messages;
    gridTranslate.language = 'en';
    this.authService.logout();
  }

  public onMenuItemSelect({ item }): void {
    if (!item.items) {
      this.router.navigate(['/side-navbar', item.path]);
    }
  }

  public restrictUserAccessToMenuItems() {
    let helper = new JwtHelperService();
    let token = sessionStorage.getItem('oauth-access-token');
    const tokenPayload = helper.decodeToken(token);
    let roles = tokenPayload.authorities;
    this.activeRoles = roles;
    console.log('this.activeRoles', this.activeRoles)
    this.finalActiveRoles = this.activeRoles.filter((menuItemList: any) =>
      menuItemList === 'ROLE_GROUP_READ' || menuItemList === 'ROLE_MASTER_R_ERM'
      || menuItemList === 'ROLE_USER_READ' || menuItemList === 'ROLE_GROUP_WRITE'
      || menuItemList === 'ROLE_USER_WRITE');
    console.log('this.finalActiveRoles', this.finalActiveRoles)

    this.showSettingsItems = this.finalActiveRoles.length > 1 ? true : false;
    console.log('this.showSettingsItems', this.showSettingsItems)
    let menuList = this.userDetailsMenu;
    menuList.forEach((element: any) => {
      this.finalActiveRoles.forEach((active_role: any) => {
        // if ('ROLE_WORKFLOW_MAPPING_WRITE' == active_role) {
        //   let workJson = { text: 'Workflow Mapping', path: 'workflow-mapping-grid', id: 5 };
        //   element.items[0].items.push(workJson);
        // } 
        if ('ROLE_USER_READ' == active_role) {
          let userJson = { text: 'User Details', path: 'user-details', id: 2 };
          element.items[0].items.push(userJson);
        } else if ('ROLE_GROUP_READ' == active_role) {
          let groupJson = { text: 'Group Details', path: 'group-details', id: 1 };
          element.items[0].items.push(groupJson);
        }
        // else if ('ROLE_MASTER_R_ERM' == active_role) {
        //   let arr = [{ text: 'Organization', path: 'view-organization-grid' },
        //   { text: 'Department', path: 'view-department-grid' },
        //   { text: 'Financial Year', path: 'view-financial-year-grid' },
        //   { text: 'Financial Period', path: 'view-financial-period-grid' },
        //   { text: 'Risk Owner', path: 'view-risk-owner-grid' },
        //   { text: 'Risk Category', path: 'view-risk-category-grid' },
        //   { text: 'Risk Category Weightage', path: 'view-risk-category-weightage' },
        //   { text: 'Risk Sub Category Weightage', path: 'view-risk-sub-category-weightage' },
        //   { text: 'Threshold Reminder', path: 'view-threshold-reminder-grid'}]
        //   element.items[1].items.push(...arr);
        // }


        // else if ('ROLE_DEPARTMENT_MAPPING_WRITE' == active_role) {
        //   let departmentJson = { text: 'Department Mapping', path: 'department-mapping-grid', id: 4 };
        //   element.items[0].items.push(departmentJson);
        //   let departmentJsons = { text: 'Reminder Mapping', path: 'remainder-mapping', id: 6 };
        //   element.items[0].items.push(departmentJsons);
        // }
        // else if ('ROLE_MASTER_WRITE' == active_role) {
        //   let masterJson = {
        //     text: 'Master', items: [
        //       { text: 'Organization', path: 'organization-grid' },
        //       { text: 'Department', path: 'department-grid' },
        //       { text: 'Country', path: 'country-grid' },
        //       { text: 'Location', path: 'location-grid' },
        //     ]
        //     , id: 3
        //   };
        //   element.items[0].items.push(masterJson);
        // }
        // else if ('ROLE_MASTER_WRITE' == active_role) {
        //   let masterJson1 = {
        //     text: 'Master', items: [
        //       { text: 'Organization', path: 'view-organization-grid' },
        //       { text: 'Department', path: 'view-department-grid' },
        //       { text: 'Financial Year', path: 'view-financial-year-grid' },
        //       { text: 'Financial Period', path: 'view-financial-period-grid' },
        //       { text: 'Risk Owner', path: 'view-risk-owner-grid' },
        //       { text: 'Risk Category', path: 'view-risk-category-grid' },
        //     ]
        //     , id: 7
        //   };
        //   element.items[0].items.push(masterJson1);
        // }
        // element.items[0].items.sort((a: any, b: any) => a.id - b.id);
      });

    })
    if (roles.indexOf("ROLE_WORKFLOW_READ") >= 0 || roles.indexOf("ROLE_WORKFLOW_WRITE") >= 0) {
      this.showAlertInbox = true;
    }

    if (roles.indexOf("ROLE_NOTIFICATION_READ") >= 0 || roles.indexOf("ROLE_NOTIFICATION_WRITE") >= 0) {
      this.showNotifications = true;
    }

    // if (roles.indexOf("ROLE_GROUP_READ") < 0 && roles.indexOf("ROLE_GROUP_WRITE") < 0) {
    //   let index = this.settingsItems[0].items[0].items.findIndex(item => item.text == "Group Details");
    //   this.settingsItems[0].items[0].items.splice(0, 1);
    // }

    // if (roles.indexOf("ROLE_USER_READ") < 0 && roles.indexOf("ROLE_USER_WRITE") < 0) {
    //   let index = this.settingsItems[0].items[0].items.findIndex(item => item.text == "User Details");
    //   this.settingsItems[0].items[0].items.splice(index, 1);
    // }

    // if (roles.indexOf("ROLE_CNFG_READ") < 0 && roles.indexOf("ROLE_CNFG_WRITE") < 0) {
    //   let index = this.settingsItems[0].items[0].items.findIndex(item => item.text == "Configuration");
    //   this.settingsItems[0].items[0].items.splice(index, 1);
    // }

    // this.showEnterpriseMgmt = roles.indexOf("ROLE_ENTERPRISE_RISK_MGMT_READ") > 0 ? true : false;
    // this.showBusinessContMgmt = roles.indexOf("ROLE_BUSINESS_CONTINUITY_MGMT_READ") > 0 ? true : false;
    // this.incidentMgmt = roles.indexOf("ROLE_INCIDENT_MANAGEMENT_READ") > 0 ? true : false;
    // this.riskMgmt = roles.indexOf("ROLE_IT_RISK_MGMT_READ") > 0 ? true : false;
    // this.policyMgmt = roles.indexOf("ROLE_POLICY_MANAGEMENT_READ") > 0 ? true : false;
    // this.thirdPartyRiskMgmt = roles.indexOf("ROLE_THIRD_PARTY_RISK_MGMT_READ") > 0 ? true : false;
    // this.showCompliance = roles.indexOf("ROLE_COMPLIANCE_AUDIT_MGMT_READ") > 0 ? true : false;
    // this.auditManagement = roles.indexOf("ROLE_COMPLIANCE_AUDIT_MGMT_READ") > 0 ? true : false;
    // this.vendorManagement = roles.indexOf("ROLE_COMPLIANCE_AUDIT_MGMT_READ") > 0 ? true : false;
    //this.showComplianceMgmt=roles.indexOf("ROLE_COMPLIANCE_AUDIT_MGMT_READ") >0?true:false;
    this.showEnterpriseMgmt = roles.includes("ROLE_VKRI_R_ERM");
    this.showBusinessContMgmt = roles.includes("ROLE_BUSINESS_CONTINUITY_MGMT_READ");
    this.incidentMgmt = roles.includes("ROLE_INCIDENT_MANAGEMENT_READ");
    //this.riskMgmt = roles.includes("ROLE_VIEW_IT_RISK_REGISTER_READ");//before-->
    this.riskMgmt = roles.includes("ROLE_IT_RISK_MGMT");
    this.policyMgmt = roles.includes("ROLE_POLICY_REGISTER_READ");
    this.thirdPartyRiskMgmt = roles.includes("ROLE_THIRD_PARTY_RISK_MGMT_READ");
    this.showCompliance = roles.includes("ROLE_COMPLIANCE_AUDIT_MGMT_READ");
    this.auditManagement = roles.includes("ROLE_COMPLIANCE_AUDIT_MGMT_READ");
    this.vendorManagement = roles.includes("ROLE_COMPLIANCE_AUDIT_MGMT_READ");
    if (this.settingsItems[0].items[0].items.length < 1) {
      let index = this.settingsItems[0].items.findIndex(item => item.text == "User Management");
      this.settingsItems[0].items.splice(index, 1);
      console.log("delete")
      if (this.settingsItems[0].items.length < 1) {
        this.showSettingsItems = false;
      }
    }
  }

  public changeLog(value) {
    this.selectedMenu.emit(value);
    this.currentMenu = value;
    if (value == 'ERM') {
      // this.router.navigate(["/side-navbar", "create-risk-assessment-control"]);
    } else if (value == 'BCM') {
      this.router.navigate(["/side-navbar", "bia"]);
    } else if (value == 'AUDIT') {
      this.router.navigate(["/side-navbar", "compliance-audit-management"]);
    } else if (value == 'COMPLIANCE') {
      this.router.navigate(["/side-navbar", "compliance-analytics"]);
    } else if (value == 'INCIDENT') {
      this.router.navigate(["/side-navbar", "incident-list-grid"]);
    } else if (value == 'AUDITMANAGEMENT') {
      this.router.navigate(["/side-navbar", "audit-dashboard"]);
    } else if (value == 'VENDORMANAGEMENT') {
      this.router.navigate(["/side-navbar", "vendor-dashboard"]);
    }
    else if (value == 'POLICYMANAGEMENT') {
      this.router.navigate(["/side-navbar", "policy-register-grid-new"]);
    }
  }

  // onLangaugeClick() {
  //   this.show = !this.show
  //   if (this.show) {
  //     this.langName = 'English'
  //     this.router.navigate(['/side-navbar', "ctrl-library-arabic"]);
  //   }
  //   else {
  //     this.langName = 'عربى'
  //     this.router.navigate(['/side-navbar', "analytics"]);
  //   }
  // }
  onLangaugeClick(event?: any) {
    this.translate.use(event);
    this.sharedService.updateLangValue(event);
    const gridTranslate = <GridTranslationService>this.messages;
    gridTranslate.language = gridTranslate.language === "ar" ? 'en' : 'ar';
    if (gridTranslate.language === 'ar') {
      document.body.classList.add('rtl'); // Add RTL class
    } else {
      document.body.classList.remove('rtl'); // Remove RTL class
    }
    this.sharedService.refreshTranslate.next(gridTranslate.language);
  }

  updateText(textInfo: any) {
    return this.translate.instant(textInfo);
  }

}
