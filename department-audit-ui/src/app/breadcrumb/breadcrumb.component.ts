import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { BreadCrumbItem } from '@progress/kendo-angular-navigation';
import { Subscription } from 'rxjs';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { SharedService } from '../services/shared.service';

@Component({
  selector: 'ews-breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.scss']
})
export class BreadcrumbComponent implements OnInit, OnChanges {

  @Input("breadCrumbItem") breadCrumbItem: BreadCrumbItem;

  public items: BreadCrumbItem[] = [];
  public riskAssessmentApprove: any;

  private routesData: Subscription;

  constructor(private router: Router, private activatedRoute: ActivatedRoute,
    private translate: TranslateService, private sharedService: SharedService,) {
    //this.initRoutes();

    /*  this.router.events.pipe(filter((event) => event instanceof NavigationEnd))
     .subscribe(event => {
         console.log(this.activatedRoute.root.firstChild.routeConfig);
         //return this.buildBreadCrumb(this.activatedRoute.root);
         console.log("child route:"+this.activatedRoute.snapshot.firstChild.data['breadcrumb']);
         return this.loadBreadCrumbItems(this.activatedRoute.root);
       }
     ); */
    this.activatedRoute.queryParams.subscribe((params: any) => {
      if (params.approve == 'true') {
        this.riskAssessmentApprove = 'Approve Risk Assessment';
      } else if (params.controleffectiveness == 'true') {
        this.riskAssessmentApprove = 'Control Effectiveness Evaluation';
      } else if (params.periodicrisk == 'true') {
        this.riskAssessmentApprove = 'Perform Periodic Risk Assessment';
      }
    });
  }

  ngOnInit(): void {
    //this.routesData.unsubscribe();
    this.sharedService.refreshTranslate.subscribe((data) => {
      setTimeout(() => {
        this.translate.use(data);
        this.updateBreadcrumbItemsLulu(this.breadCrumbItem);
      }, 1000)

    });
  }

  ngOnChanges(): void {
    if (this.breadCrumbItem.text === 'Create Risk Assessment'
      || this.breadCrumbItem.text === 'Approve Risk Assessment'
      || this.breadCrumbItem.text === 'Control Effectiveness Evaluation'
      || this.breadCrumbItem.text === 'Perform Periodic Risk Assessment'
    ) {
      this.riskAssessmentApprove = [];
    }
    this.updateBreadcrumbItemsLulu(this.breadCrumbItem);


  }

  public onItemClick(item: BreadCrumbItem): void {
    this.router.navigate(['/side-navbar', item.title]);
    this.riskAssessmentApprove = [];
  }

  private initRoutes(): void {
    this.routesData = this.router.events.subscribe(d => {
      this.items = this.router.url
        .split('/')
        .filter(Boolean)
        .map((segment, i, arr) => {
          return {
            text: segment.charAt(0).toUpperCase() + segment.slice(1),
            title: segment
          };
        });

      this.items = [
        {
          text: 'Home',
          title: 'Home',
          icon: 'home'
        },
        ...this.items
      ];
      (this.items);
    });
  }

  /**from ecl**/
  buildBreadCrumb(route: ActivatedRoute, url: string = '',
    breadcrumbs: Array<BreadCrumbItem> = []): Array<BreadCrumbItem> {
    // If no routeConfig is avalailable we are on the root path
    const label = route.routeConfig ? route.routeConfig.data['breadcrumb'] : 'User Management';
    const path = route.routeConfig ? route.routeConfig.path : '';
    // In the routeConfig the complete path is not available,
    // so we rebuild it each time
    const nextUrl = `${url}${path}/`;
    const breadcrumb = {
      text: label,
      path: path,
    };
    const newBreadcrumbs = [...breadcrumbs, breadcrumb];
    if (route.firstChild) {
      // If we are not on our current path yet,
      // there will be more children to look after, to build our breadcumb
      return this.buildBreadCrumb(route.firstChild, nextUrl, newBreadcrumbs);
    }
    this.items = newBreadcrumbs;
    return newBreadcrumbs;
  }

  loadBreadCrumbItems(route: ActivatedRoute) {
    if (route.firstChild.routeConfig) {
      let item: BreadCrumbItem = {
        text: route.firstChild.routeConfig.data["breadcrumb"],
        title: route.firstChild.routeConfig.path
      }
      this.updateBreadcrumbItems(item);
    }
  }

  public updateBreadcrumbItems(breadCrumbItem) {
    if (breadCrumbItem.text == "Compliance & Audit Management") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Compliance Management'),
        icon: "k-icon k-i-aggregate-fields"
      }
      this.items = [...this.items, item];
    }
    // if (breadCrumbItem.text == "Create BIA" || breadCrumbItem.text == "Edit BIA"
    //   || breadCrumbItem.text == "View BIA") {
    //   let item1: BreadCrumbItem = {
    //     text: 'Business Continuity Management',
    //     icon: "k-icon k-i-aggregate-fields"
    //   }
    //   let item2: BreadCrumbItem = {
    //     text: 'Business Impact Analysis',
    //     title: "bia"
    //   }
    //   this.items = [...this.items, item1, item2];
    // }

    if (breadCrumbItem.text == "Business Entity Mapping") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Business Entity Mapping'),
        icon: "k-icon k-i-aggregate-fields"
      }
      this.items = [...this.items, item];
    }
    if (breadCrumbItem.text == "Create Organization Hierarchy" || breadCrumbItem.text == "Add Organization Hierarchy"
    ) {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Business Entity Mapping'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Organization Hierarchy'),
        title: "business-entity-mapping"
      }
      this.items = [...this.items, item1, item2];
    }

    if (breadCrumbItem.text == "Audit Planning" || breadCrumbItem.text == "Audit Creation" || breadCrumbItem.text == "Perform Audit") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Audit Management'),
        icon: "k-icon k-i-aggregate-fields"
      }
      this.items = [...this.items, item];
    }
    if (breadCrumbItem.text == "Create Audit Planning" || breadCrumbItem.text == "View Audit Planning"
      || breadCrumbItem.text == "Edit Audit Planning"
    ) {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Audit Management'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Audit Planning'),
        title: "view-audit-planning-grid"
      }
      this.items = [...this.items, item1, item2];
    }

    if (breadCrumbItem.text == "Create Audit" || breadCrumbItem.text == "View Audit"
      || breadCrumbItem.text == "Edit Audit"
    ) {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Audit Management'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Audit Creation'),
        title: "view-audit-planning-grid"
      }
      this.items = [...this.items, item1, item2];
    }


    if (breadCrumbItem.text == "Business Impact Analysis") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Business Continuity Management'),
        icon: "k-icon k-i-aggregate-fields"
      }
      this.items = [...this.items, item];
    }
    if (breadCrumbItem.text == "Create BIA" || breadCrumbItem.text == "Edit BIA"
      || breadCrumbItem.text == "View BIA") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Business Continuity Management'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Business Impact Analysis'),
        title: "bia"
      }
      this.items = [...this.items, item1, item2];
    }

    if (breadCrumbItem.text == "Workshop" || breadCrumbItem.text == "Create Convene") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Risk Identification'),
        icon: "k-icon k-i-aggregate-fields"
      }
      this.items = [...this.items, item];
    }
    if (breadCrumbItem.text == "Create Workshop" || breadCrumbItem.text == "View Workshop"
      || breadCrumbItem.text == "Edit Workshop") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Risk Identification'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Workshop'),
        title: "workshop"
      }
      this.items = [...this.items, item1, item2];
    }

    if (breadCrumbItem.text == "Asset Register") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Asset Management'),
        icon: "k-icon k-i-aggregate-fields"
      }
      this.items = [...this.items, item];
    }
    if (breadCrumbItem.text == "Update/View CIA Rating") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Asset Management'),
        icon: "k-icon k-i-aggregate-fields"
      }
      this.items = [...this.items, item];
    }
    if (breadCrumbItem.text == "Create Asset" || breadCrumbItem.text == "View Asset"
      || breadCrumbItem.text == "Edit Asset") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Asset Management'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Asset Register'),
        title: "asset-register-grid"
      }
      this.items = [...this.items, item1, item2];
    }
    if (breadCrumbItem.text == "Create Compliance" || breadCrumbItem.text == "View Compliance"
      || breadCrumbItem.text == "Edit Compliance") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Compliance Management'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Regulation Register'),
        title: "regulation-register-grid"
      }
      this.items = [...this.items, item1, item2];
    }
    // if (breadCrumbItem.text == "Create Policy" || breadCrumbItem.text == "View Policy"
    //   || breadCrumbItem.text == "Edit Policy") {
    //   let item1: BreadCrumbItem = {
    //     text: 'Compliance Management',
    //     icon: "k-icon k-i-aggregate-fields"
    //   }
    //   let item2: BreadCrumbItem = {
    //     text: 'Policy Register',
    //     title: "policy-register-grid"
    //   }
    //   this.items = [...this.items, item1, item2];
    // }
    if (breadCrumbItem.text == "Create Policy" || breadCrumbItem.text == "View Policy"
      || breadCrumbItem.text == "Edit Policy") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Policy Register'),
        title: "policy-register-grid-new"
      }
      this.items = [...this.items, item1, item2];
    }
    if (breadCrumbItem.text == "Assessment Templates" || breadCrumbItem.text == "Assessment Creation"
      || breadCrumbItem.text == "Assessment Approval" || breadCrumbItem.text == "Perform Initial Assessment"
      || breadCrumbItem.text == "Perform Post-Treatment Assessment" || breadCrumbItem.text == "Assessment Register") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Assessment'),
        icon: "k-icon k-i-aggregate-fields"
      }
      this.items = [...this.items, item];

    }
    if (breadCrumbItem.text == "View Templates" || breadCrumbItem.text == "Edit Templates") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Assessment'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Assessment Templates'),
        title: "assessment-template-grid"
      }
      this.items = [...this.items, item1, item2];
    }
    if (breadCrumbItem.text == "Create Assessment" || breadCrumbItem.text == "View Assessment"
      || breadCrumbItem.text == "Edit Assessment") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Assessment'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Assessment Creation'),
        title: "assessment-template-grid"
      }
      this.items = [...this.items, item1, item2];
    }
    if (breadCrumbItem.text == "Assessment Summary") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Assessment'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Assessment Approval'),
        title: "assessment-template-grid"
      }
      this.items = [...this.items, item1, item2];
    }
    if (breadCrumbItem.text == "Perform Initial Assessment Summary") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Assessment'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Perform Initial Assessment'),
        title: "perform-initial-assessment-grid"
      }
      this.items = [...this.items, item1, item2];
    }
    if (breadCrumbItem.text == "Post-Treatment Assessment Summary") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Assessment'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Perform Post-Treatment Assessment'),
        title: "post-treatment-assessment-grid"
      }
      this.items = [...this.items, item1, item2];
    }
    if (breadCrumbItem.text == "IT Risk Library" || breadCrumbItem.text == "IT Control Library"
      || breadCrumbItem.text == "Vulnerability Registration" || breadCrumbItem.text == "Threat Registration"
      || breadCrumbItem.text == "TVI Registration") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Library'),
        icon: "k-icon k-i-aggregate-fields"
      }
      this.items = [...this.items, item];
    }
    if (breadCrumbItem.text == "Create Single Risk" || breadCrumbItem.text == "View Risk"
      || breadCrumbItem.text == "Edit Risk" || breadCrumbItem.text == "Create Bulk Risk") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Library'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Risk Library'),
        title: "risk-library"
      }
      this.items = [...this.items, item1, item2];
    } if (breadCrumbItem.text == "Create Single Control" || breadCrumbItem.text == "View Control"
      || breadCrumbItem.text == "Edit Control" || breadCrumbItem.text == "Create Bulk Control") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Library'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Control Library'),
        title: "control-library"
      }
      this.items = [...this.items, item1, item2];
    }
    if (breadCrumbItem.text == "Create Single Threat" || breadCrumbItem.text == "View Threat"
      || breadCrumbItem.text == "Edit Threat" || breadCrumbItem.text == "Create Bulk Threat") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Library'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Threat Registration'),
        title: "threat-grid"
      }
      this.items = [...this.items, item1, item2];
    }
    if (breadCrumbItem.text == "Create Single Vulnerability" || breadCrumbItem.text == "View Vulnerability"
      || breadCrumbItem.text == "Edit Vulnerability" || breadCrumbItem.text == "Create Bulk Vulnerability") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Library'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Vulnerability Registration'),
        title: "vulnerability-grid"
      }
      this.items = [...this.items, item1, item2];
    }

    if (breadCrumbItem.text == "Create Single Threat" || breadCrumbItem.text == "View Threat"
      || breadCrumbItem.text == "Edit Threat" || breadCrumbItem.text == "Create Bulk Threat") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Library'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Threat Registration'),
        title: "threat-grid"
      }
      this.items = [item1, item2];
    }
    if (breadCrumbItem.text == "Key Risk Indicator"
      || breadCrumbItem.text == "Create KRI" || breadCrumbItem.text == "View KRI"
      || breadCrumbItem.text == "Edit KRI") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Key Risk Indicator'),
        icon: "eye"
      }
      this.items = [...this.items, item];
    }
    if (breadCrumbItem.text == "Update KRI Metrics") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Key Risk Indicators'),
        icon: "k-icon k-i-table-cell-properties"
      }
      this.items = [...this.items, item];
    }
    if (breadCrumbItem.text == "IT Risk Register"
      || breadCrumbItem.text == "Add Additional Information" || breadCrumbItem.text == 'View Risk Register') {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Register'),
        icon: "k-icon k-i-file-add"
      }
      this.items = [...this.items, item];
    }
    if (breadCrumbItem.text == "Analytics" || breadCrumbItem.text == "Residual Heatmap") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Analytics'),
        icon: "k-icon k-i-home"
      }
      this.items = [...this.items, item];
    }

    if (breadCrumbItem.text == "Inherent Heatmap" || breadCrumbItem.text == "Residual Heatmap") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Analytics'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Dashboard'),
        title: "analytics"
      }
      this.items = [item1, item2];

    }

    if (breadCrumbItem.text == "Vendor Register" || breadCrumbItem.text == "Vendor Creation Submission"
      || breadCrumbItem.text == "Vendor Creation Approval") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Vendor Management'),
        icon: "gear"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Vendor Creation'),
        title: "vendor-Register-grid"
      }
      this.items = [...this.items, item1, item2];
    }

    if (breadCrumbItem.text == "Create Single Vendor" || breadCrumbItem.text == "View Vendor"
      || breadCrumbItem.text == "Edit Vendor" || breadCrumbItem.text == "Create Bulk Vendor") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Vendor Risk Management'),
        icon: "gear"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Vendor Creation'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item3: BreadCrumbItem = {
        text: this.getLangVal('Vendor Register'),
        title: "vendor-Register-grid"
      }
      this.items = [...this.items, item1, item2, item3];
    }

    if (breadCrumbItem.text == "Vendor Creation Submission Details") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Vendor Risk Management'),
        icon: "gear"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Vendor Creation'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item3: BreadCrumbItem = {
        text: this.getLangVal('Vendor Creation Submission'),
        title: "vendor-creation-submission-grid"
      }
      this.items = [...this.items, item1, item2, item3];
    }
    if (breadCrumbItem.text == "Vendor Creation Approval Details") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Vendor Risk Management'),
        icon: "gear"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Vendor Creation'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item3: BreadCrumbItem = {
        text: this.getLangVal('Vendor Creation Approval'),
        title: "vendor-creation-approval-grid"
      }
      this.items = [...this.items, item1, item2, item3];
    }

    //for vendor assessment

    if (breadCrumbItem.text == "Vendor Assessment" || breadCrumbItem.text == "Vendor Assessment Submission"
      || breadCrumbItem.text == "Vendor Assessment Approval" || breadCrumbItem.text == "Vendor Assessment Details"
      || breadCrumbItem.text == "Vendor Assessment Submission Details" || breadCrumbItem.text == "Vendor Assessment Approval Details") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Vendor Risk Management'),
        icon: "gear"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Vendor Assessment'),
        title: "vendor-assessment-grid"
      }
      this.items = [...this.items, item1, item2];
    }

    if (breadCrumbItem.text == "Vendor Findings" || breadCrumbItem.text == "Vendor Findings Details") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Vendor Risk Management'),
        icon: "gear"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Findings'),
        title: "vendor-findings-grid"
      }
      this.items = [...this.items, item1, item2];
    }
    if (breadCrumbItem.text == "Approve (Inherent Risk)" || breadCrumbItem.text == "Approve (Residual Risk)") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Vendor Management'),
        icon: "gear"
      }
      this.items = [...this.items, item1];
    }
    if (breadCrumbItem.text == "Approve (Inherent Risk) Details"
    ) {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Vendor Risk Management'),
        icon: "gear"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Approve (Inherent Risk)'),
        title: "inherent-risk-approve-grid"
      }
      this.items = [...this.items, item1, item2];
    }
    if (breadCrumbItem.text == "Approve (Residual Risk) Details"
    ) {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Vendor Risk Management'),
        icon: "gear"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Approve (Residual Risk) Details'),
        title: "residual-risk-approve-grid"
      }
      this.items = [...this.items, item1, item2];
    }

    if (breadCrumbItem.text == "Add Control/Mitigation") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Vendor Risk Management'),
        icon: "gear"
      }
      this.items = [...this.items, item1];
    }

    if (breadCrumbItem.text == "Summary") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Vendor Risk Management'),
        icon: "gear"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Add Control/Mitigation'),
        title: "add-control-grid"
      }
      this.items = [...this.items, item1, item2];
    }


    if (breadCrumbItem.text == "Group Details" || breadCrumbItem.text == "User Details") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('User Management'),
        icon: "gear"
      }
      this.items = [...this.items, item];
    }
    if (breadCrumbItem.text == "Create User" || breadCrumbItem.text == "View User"
      || breadCrumbItem.text == "Edit User" || breadCrumbItem.text == "Create Bulk Users") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('User Management'),
        icon: "gear"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('User Details'),
        title: "user-details"
      }
      this.items = [...this.items, item1, item2];
    } else if (breadCrumbItem.text == "Create Group" || breadCrumbItem.text == "View Group"
      || breadCrumbItem.text == "Edit Group") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('User Management'),
        icon: "gear"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Group Details'),
        title: "group-details"
      }
      this.items = [...this.items, item1, item2];
    }
    let item2: BreadCrumbItem = {
      text: this.getLangVal(breadCrumbItem.text),
      title: breadCrumbItem.title
    }
    this.items = [...this.items, item2];
    // Newly For Policy Management:

    // if (breadCrumbItem.text == "Dashboard") {
    //   let item1: BreadCrumbItem = {
    //     text: 'Policy Management',
    //     icon: "connector"
    //   }
    //   let item2: BreadCrumbItem = {
    //     text: 'Dashboard',
    //     title: "policy-dashboard"
    //   }
    //   this.items = [item1];
    // }






    if (breadCrumbItem.text == "Policy Registers") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Policy Register'),
        title: "policy-register-grid-new"
      }
      this.items = [item1, item2];
    }

    if (breadCrumbItem.text == "Create Policy Register") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Policy Register'),
        title: "policy-register-grid-new"
      }

      let item3: BreadCrumbItem = {
        text: this.getLangVal('Create policy'),
        title: "create-policy"
      }

      this.items = [item1, item2, item3];
    }



    // Newly For Policy Management ---> Collaborate  :

    if (breadCrumbItem.text == "Policy Collaborate") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Collaborator'),
        title: "collaborate-grid"
      }
      this.items = [item1, item2];
    }
    if (breadCrumbItem.text == "Policy Report") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Policy Report'),
        title: "policy-report"
      }
      this.items = [item1, item2];
    }
    if (breadCrumbItem.text == "Alert Notification") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Alert Notification'),
        title: "policy-customized-report"
      }
      this.items = [item1, item2];
    }

    if (breadCrumbItem.text == "Policy Customized Report") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Policy Customized Report'),
        title: "policy-customized-report"
      }
      this.items = [item1, item2];
    }
    if (breadCrumbItem.text == "Create Policy Collaborate") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Collaborator'),
        title: "collaborate-grid"
      }

      let item3: BreadCrumbItem = {
        text: this.getLangVal('Summary'),
        title: "collaborate-create"
      }

      this.items = [item1, item2, item3];
    }


    // Newly For Policy Management ---> Review  :

    if (breadCrumbItem.text == "Policy Review") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Review'),
        title: "policy-review-grid"
      }
      this.items = [item1, item2];
    }


    if (breadCrumbItem.text == "Create Policy Review") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Review'),
        title: "policy-review-grid"
      }

      let item3: BreadCrumbItem = {
        text: this.getLangVal('Summary'),
        title: "policy-review-details"
      }

      this.items = [item1, item2, item3];
    }


    // Newly For Policy Management ---> Approve  :

    if (breadCrumbItem.text == "Policy Approve") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Approve'),
        title: "policy-approve-grid"
      }
      this.items = [item1, item2];
    }


    if (breadCrumbItem.text == "Create Policy Approve") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Approve'),
        title: "policy-approve-grid"
      }

      let item3: BreadCrumbItem = {
        text: this.getLangVal('Summary'),
        title: "policy-approve-details"
      }

      this.items = [item1, item2, item3];
    }


    // Newly For Policy Management ---> Publish & Attestation  :

    if (breadCrumbItem.text == "Policy Publish and Attestation") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Policy Publish and Attestation'),
        title: "policy-publish-attestation-grid"
      }
      this.items = [item1, item2];
    }


    if (breadCrumbItem.text == "Create Publish and Attestation") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Publish and Attestation'),
        title: "policy-publish-attestation-grid"
      }

      let item3: BreadCrumbItem = {
        text: this.getLangVal('Summary'),
        title: "publish-attestation-details"
      }

      this.items = [item1, item2, item3];
    }

    // Newly For Policy Management ---> Alert Inbox  :

    if (breadCrumbItem.text == "Alert Inbox") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Alert Inbox'),
        icon: "connector"
      }
      this.items = [item1]
    }

    if (breadCrumbItem.text == "Create Inbox") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Alert Inbox'),
        title: "policy-alert-inbox-grid"
      }

      let item3: BreadCrumbItem = {
        text: this.getLangVal('Summary'),
        title: "publish-inbox-details"
      }

      this.items = [item1, item2, item3];
    }


    // Newly For Policy Management ---> Periodic Review:

    if (breadCrumbItem.text == "Periodic Review") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Periodic Review'),
        title: "policy-periodic-review-grid"
      }
      this.items = [item1, item2];
    }


    if (breadCrumbItem.text == "Edit Periodic Review") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Periodic Review'),
        title: "policy-periodic-review-grid"
      }

      let item3: BreadCrumbItem = {
        text: this.getLangVal('Summary'),
        title: "policy-periodic-review-grid"
      }

      this.items = [item1, item2, item3];
    }

    if (breadCrumbItem.text == "View Periodic Review") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Policy Management'),
        icon: "connector"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Periodic Review'),
        title: "policy-periodic-review-grid"
      }

      let item3: BreadCrumbItem = {
        text: this.getLangVal('Summary'),
        title: "policy-periodic-review-grid"
      }

      this.items = [item1, item2, item3];
    }
    if (breadCrumbItem.text == "View Unique ID") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('View Unique ID'),
      }
      this.items = [item1];
    }

    if (breadCrumbItem.text == "Create Unique ID") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Create Unique ID'),
      }
      this.items = [item1];
    }

    if (breadCrumbItem.text == "Edit Unique ID") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Edit Unique ID'),
      }
      this.items = [item1];
    }

    if (breadCrumbItem.text == "Unique ID") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Unique ID'),
      }
      this.items = [item1];
    }
    if (breadCrumbItem.text == "Location Details") {
      let item2: BreadCrumbItem = {
        text: this.getLangVal('master.common.location.details'),
        title: "location-grid"
      }
      this.items = [item2];
    }
    if (breadCrumbItem.text == "Create Location" || breadCrumbItem.text == "View Location" ||
      breadCrumbItem.text == "Edit Location") {
      let item2: BreadCrumbItem = {
        text: this.getLangVal(breadCrumbItem.text),
        title: breadCrumbItem.title
      }
      this.items = [item2];
    }
    if (breadCrumbItem.text == "Country Details") {
      let item2: BreadCrumbItem = {
        text: this.getLangVal('master.common.country.details'),
        title: "country-grid"
      }
      this.items = [item2];
    }
    if (breadCrumbItem.text == "Create Country" || breadCrumbItem.text == "View Country" ||
      breadCrumbItem.text == "Edit Country") {
      let item2: BreadCrumbItem = {
        text: this.getLangVal(breadCrumbItem.text),
        title: breadCrumbItem.title
      }
      this.items = [item2];
    }

    if (breadCrumbItem.text == "Department Details") {
      let item2: BreadCrumbItem = {
        text: this.getLangVal('master.common.department.details'),
        title: "country-grid"
      }
      this.items = [item2];
    }
    if (breadCrumbItem.text == "Create Depratment" || breadCrumbItem.text == "Edit Depratment" ||
      breadCrumbItem.text == "View Depratment") {
      let item2: BreadCrumbItem = {
        text: this.getLangVal(breadCrumbItem.text),
        title: breadCrumbItem.title
      }
      this.items = [item2];
    }

    if (breadCrumbItem.text == "Organization Details") {
      let item2: BreadCrumbItem = {
        text: this.getLangVal('master.common.organization.master'),
        title: "country-grid"
      }
      this.items = [item2];
    }
    if (breadCrumbItem.text == "Create Organization" || breadCrumbItem.text == "Edit Organization" ||
      breadCrumbItem.text == "View Organization") {
      let item2: BreadCrumbItem = {
        text: this.getLangVal(breadCrumbItem.text),
        title: breadCrumbItem.title
      }
      this.items = [item2];
    }

    if (breadCrumbItem.text == "Edit TVI Matrix" || breadCrumbItem.text == "View TVI Matrix" ||
      breadCrumbItem.text == "Create TVI Matrix" || breadCrumbItem.text == "Create Bulk TVI") {
      let item1: BreadCrumbItem = {
        text: this.getLangVal('Library'),
        icon: "k-icon k-i-aggregate-fields"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('TVI Registration'),
        title: "control-library"
      }
      let item3: BreadCrumbItem = {
        text: this.getLangVal(breadCrumbItem.text),
        title: breadCrumbItem.title
      }
      this.items = [item1, item2, item3];
    }
  }



  public updateBreadcrumbItemsLulu(breadCrumbItem) {
    this.items = [];
    if (breadCrumbItem.text == "Organization" || breadCrumbItem.text == "Department"
      || breadCrumbItem.text == "Financial Year" || breadCrumbItem.text == "Financial Period"
      || breadCrumbItem.text == "Risk Owner"
      || breadCrumbItem.text == "Risk Category"
      || breadCrumbItem.text == "Threshold Reminder"
      || breadCrumbItem.text == "Audit Profile Management"
    ) {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Master'),
      }
      let item2: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2];
    }

    if (breadCrumbItem.text == "Create Threshold Reminder" || breadCrumbItem.text == "Edit Threshold Reminder") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Master'),
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Threshold Reminder'),
        title: "view-threshold-reminder-grid"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2, item3];
    }

    if (breadCrumbItem.text == "Create Organization" || breadCrumbItem.text == "View Organization" || breadCrumbItem.text == "Edit Organization") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Master'),
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Organization'),
        title: "view-organization-grid"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2, item3];
    }


    if (breadCrumbItem.text == "Create Department" || breadCrumbItem.text == "View Department"
      || breadCrumbItem.text == "Edit Department") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Master'),
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('Department'),
        title: "view-department-grid"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2, item3];
    }

    if (breadCrumbItem.text == "Create Risk Category" || breadCrumbItem.text == "View Risk Category"
      || breadCrumbItem.text == "Edit Risk Category") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Master'),
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('itrisk.management.register.riskcategory'),
        title: "view-risk-category-grid"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2, item3];
    }

    if (breadCrumbItem.text == "Create Risk Owner" || breadCrumbItem.text == "View Risk Owner"
      || breadCrumbItem.text == "Edit Risk Owner") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Master'),
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('master.RiskOwner'),
        title: "view-risk-owner-grid"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2, item3];
    }

    if (breadCrumbItem.text == "Create Financial Period" || breadCrumbItem.text == "View Financial Period"
      || breadCrumbItem.text == "Edit Financial Period") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Master'),
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('master.financialPeriod'),
        title: "view-financial-period-grid"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2, item3];

    }
    if (breadCrumbItem.text == "Create Financial Year" || breadCrumbItem.text == "View Financial Year"
      || breadCrumbItem.text == "Edit Financial Year") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Master'),
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('master.financialYear'),
        title: "view-financial-year-grid"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2, item3];
    }

    if (breadCrumbItem.text == "Create Risk Assessment") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('it.risk.control.risk.assessment'),
      }
      let item2: BreadCrumbItem = {
        text: 'Create Risk Assessment',
        title: "create-risk-assessment-control"
      }
      this.items = [item, item2];
    }
    if (breadCrumbItem.text == "Risk Assessment") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('it.risk.control.risk.assessment'),
        title: "create-risk-assessment-control"
      }
      let item2: BreadCrumbItem = {
        text: 'Create Risk Assessment',
      }
      this.items = [item, item2];
    }


    if (breadCrumbItem.text == "Approve Risk Assessment") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('it.risk.control.risk.assessment'),
        title: "create-risk-assessment-control"
      }
      let item2: BreadCrumbItem = {
        text: 'Approve Risk Assessment',
      }
      this.items = [item, item2];
    }

    if (this.riskAssessmentApprove == "Approve Risk Assessment") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('it.risk.control.risk.assessment'),
        title: "create-risk-assessment-control"
      }
      let item2: BreadCrumbItem = {
        text: 'Approve Risk Assessment',
        title: "approval-risk-assessment-control-grid"
      }
      let item3: BreadCrumbItem = {
        text: 'View Risk Assessment',
      }
      this.items = [item, item2, item3];
    }
    if (breadCrumbItem.text == "Control Effectiveness Evaluation") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('it.risk.control.risk.assessment'),
        title: "create-risk-assessment-control"
      }
      let item2: BreadCrumbItem = {
        text: 'Control Effectiveness Evaluation',
      }
      this.items = [item, item2];
    }
    if (this.riskAssessmentApprove == "Control Effectiveness Evaluation") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('it.risk.control.risk.assessment'),
        title: "create-risk-assessment-control"
      }
      let item2: BreadCrumbItem = {
        text: 'Control Effectiveness Evaluation',
        title: "control-effectiveness-risk-assessment-grid"
      }
      let item3: BreadCrumbItem = {
        text: 'Summary',
      }
      this.items = [item, item2, item3];
    }

    if (breadCrumbItem.text == "Perform Periodic Risk Assessment") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('it.risk.control.risk.assessment'),
        title: "create-risk-assessment-control"
      }
      let item2: BreadCrumbItem = {
        text: 'Perform Periodic Risk Assessment',
      }
      this.items = [item, item2];
    }

    if (this.riskAssessmentApprove == "Perform Periodic Risk Assessment") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('it.risk.control.risk.assessment'),
        title: "create-risk-assessment-control"
      }
      let item2: BreadCrumbItem = {
        text: 'Perform Periodic Risk Assessment',
        title: "approval-risk-assessment-control-grid"
      }
      let item3: BreadCrumbItem = {
        text: 'Summary',
      }
      this.items = [item, item2, item3];
    }

    // kri dashboard
    if (breadCrumbItem.text == "KRI Dashboards") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Dashboard'),
        title: "kri-dashboard"
      }
      // let item2: BreadCrumbItem = {
      //   text: 'KRI Dashboards',
      // }
      this.items = [item];
    }


    // Risk Libaray 
    if (breadCrumbItem.text == "Risk Library") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Library'),
        title: "risk-library-standalone-grid"
      }
      let item2: BreadCrumbItem = {
        text: 'Risk Library',
      }
      this.items = [item, item2];
    }

    if (breadCrumbItem.text == "Create Risk Library" ||
      breadCrumbItem.text == "Edit Risk Library" ||
      breadCrumbItem.text == "View Risk Library" ||
      breadCrumbItem.text == "Create Bulk Risk"
    ) {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Library'),
        title: "risk-library-standalone-grid"
      }
      let item2: BreadCrumbItem = {
        text: 'Risk Library',
        title: "risk-library-standalone-grid"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2, item3];
    }

    // Control Libaray 
    if (breadCrumbItem.text == "Control Library") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Library'),
        title: "risk-library-standalone-grid"
      }
      let item2: BreadCrumbItem = {
        text: 'Control Library',
      }
      this.items = [item, item2];
    }

    if (breadCrumbItem.text == "Create Control Library" ||
      breadCrumbItem.text == "Edit Control Library" ||
      breadCrumbItem.text == "View Control Library" ||
      breadCrumbItem.text == "Create Bulk Control"
    ) {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Library'),
        title: "control-library-standalone-grid"
      }
      let item2: BreadCrumbItem = {
        text: 'Control Library',
        title: "control-library-standalone-grid"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2, item3];
    }


    // KRI
    if (breadCrumbItem.text == "Key Risk Indicator") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Key Risk Indicator'),
        title: "kri"
      }
      let item2: BreadCrumbItem = {
        text: 'Create KRI',
      }
      this.items = [item, item2];
    }

    if (breadCrumbItem.text == "Create KRI" ||
      breadCrumbItem.text == "View KRI" ||
      breadCrumbItem.text == "Edit KRI" ||
      breadCrumbItem.text == "Create Bulk Control" ||
      breadCrumbItem.text == 'Map KRI' ||
      breadCrumbItem.text == 'Map KRI Metrics' ||
      breadCrumbItem.text == 'Update KRI Metrics'
    ) {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Key Risk Indicator'),
        title: "kri"
      }
      let item2: BreadCrumbItem = {
        text: 'Create KRI',
        title: "kri"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2, item3];
    }

    if (breadCrumbItem.text == "RCSA Reports" ||
      breadCrumbItem.text == "KRI Reports"
    ) {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Reports'),
        title: "RCSA-report"
      }
      let item2: BreadCrumbItem = {
        text: breadCrumbItem.text,
        title: "RCSA-report"
      }
      this.items = [item, item2];
    }

    // Unique ID
    if (breadCrumbItem.text == "Unique ID") {
      let item: BreadCrumbItem = {
        text: this.getLangVal(breadCrumbItem.text),
        title: "erm-uniqueid-dashboard"
      }
      this.items = [item];
    }

    const uniqueID: BreadCrumbItem = {
      text: this.getLangVal('Unique ID'),
      title: "erm-uniqueid-dashboard"
    };
    const currentItemUnique: BreadCrumbItem = {
      text: breadCrumbItem.text,
    };
    if (["Risk Unique ID", "Control Unique ID", "KRI Unique ID",
      "Register Unique ID",
      "View Unique ID", "Edit Unique ID",
      "Create Unique ID"
    ].includes(breadCrumbItem.text)) {
      this.items = [
        uniqueID,
        currentItemUnique
      ];
    }

    // Group details
    const userManagementItem: BreadCrumbItem = {
      text: this.getLangVal('User Management'),
      title: "group-details"
    };
    const currentItem: BreadCrumbItem = {
      text: this.getLangVal(breadCrumbItem.text),
    };
    if (["Create Group", "View Group", "Edit Group"].includes(breadCrumbItem.text)) {
      this.items = [
        userManagementItem,
        { text: this.getLangVal('Group Details'), title: "group-details" },
        currentItem
      ];
    } else if (breadCrumbItem.text === "Group Details") {
      this.items = [userManagementItem, currentItem];
    }

    // User details
    const userManagementItem2: BreadCrumbItem = {
      text: this.getLangVal('User Management'),
      title: "user-details"
    };

    const currentItem2: BreadCrumbItem = {
      text: this.getLangVal(breadCrumbItem.text),
    };

    if (["Create User", "View User", "Edit User"].includes(breadCrumbItem.text)) {
      this.items = [
        userManagementItem2,
        { text: this.getLangVal('User Details'), title: "user-details" },
        currentItem2
      ];
    } else if (breadCrumbItem.text === "User Details") {
      this.items = [userManagementItem2, currentItem2];
    }

    if (breadCrumbItem.text == "EWRA Risk Category" ||
      breadCrumbItem.text == "EWRA Risk Sub-Category"
    ) {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Dashboard'),
      }
      let item2: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2];
    }




    // ADMO Master Management

    const baseItems = [
      { text: this.getLangVal('admo.master.management'), title: "organization-master-grid" },
    ];
    const organizationMasterText = this.getLangVal('admo.master.organization.master');
    const dgLevelText = this.getLangVal('admo.master.management.dg.level');
    const dgOfficeLevelText = this.getLangVal('admo.master.management.dg.office.level');
    const sectorLevel = this.getLangVal('admo.master.management.sector.level');
    const departmentLevel = this.getLangVal('admo.master.management.department.level');
    const sectionLevel = this.getLangVal('admo.master.management.section.level');
    const unitLevel = this.getLangVal('admo.master.management.unit.level');
    const createText = this.getLangVal('admo.master.management.create');
    if (breadCrumbItem.text === organizationMasterText || breadCrumbItem.text === 'Organization Master') {
      this.items = [...baseItems, { text: this.getLangVal('admo.master.organization.master') }];
    } else if (breadCrumbItem.text === dgLevelText || breadCrumbItem.text === 'DG Level') {
      this.items = [
        ...baseItems,
        { text: this.getLangVal('admo.master.organization.master'), title: "organization-master-grid" },
        { text: dgLevelText, title: "organization-master-grid" },
        { text: createText }
      ];
    }
    else if (breadCrumbItem.text === dgOfficeLevelText || breadCrumbItem.text === 'DG Office Level') {
      this.items = [
        ...baseItems,
        { text: this.getLangVal('admo.master.organization.master'), title: "organization-master-grid" },
        { text: dgOfficeLevelText, title: "organization-master-grid" },
        { text: createText }
      ];
    }
    else if (breadCrumbItem.text === sectorLevel || breadCrumbItem.text === 'Sector Level') {
      this.items = [
        ...baseItems,
        { text: this.getLangVal('admo.master.organization.master'), title: "organization-master-grid" },
        { text: sectorLevel, title: "organization-master-grid" },
        { text: createText }
      ];
    }
    else if (breadCrumbItem.text === departmentLevel || breadCrumbItem.text === 'Department Level') {
      this.items = [
        ...baseItems,
        { text: this.getLangVal('admo.master.organization.master'), title: "organization-master-grid" },
        { text: departmentLevel, title: "organization-master-grid" },
        { text: createText }
      ];
    }
    else if (breadCrumbItem.text === sectionLevel || breadCrumbItem.text === 'Section Level') {
      this.items = [
        ...baseItems,
        { text: this.getLangVal('admo.master.organization.master'), title: "organization-master-grid" },
        { text: sectionLevel, title: "organization-master-grid" },
        { text: createText }
      ];
    } else if (breadCrumbItem.text === unitLevel || breadCrumbItem.text === 'Unit Level') {
      this.items = [
        ...baseItems,
        { text: this.getLangVal('admo.master.organization.master'), title: "organization-master-grid" },
        { text: unitLevel, title: "organization-master-grid" },
        { text: createText }
      ];
    }

    //Risk Category
    if (breadCrumbItem.text == "Risk Type") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('admo.master.management'),
        title: "risk-category-master-grid"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('admo.master.management.Risk.category'),
      }
      this.items = [item, item2];
    }

    if (breadCrumbItem.text == "Risk Type Create" || breadCrumbItem.text == "Risk Type View"
    ) {
      let item: BreadCrumbItem = {
        text: this.getLangVal('admo.master.management'),
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('admo.master.management.Risk.category'),
        title: "risk-category-master-create"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text == "Risk Type Create"
          ? this.getLangVal('admo.master.management.risk.type.create')
          : this.getLangVal('admo.master.management.risk.type.view'),
      }
      this.items = [item, item2, item3];
    }

    // Control Type 
    if (breadCrumbItem.text == "Control Type") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('admo.master.management'),
        title: "control-type-grid"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('admo.master.management.controlType'),
      }
      this.items = [item, item2];
    }

    if (breadCrumbItem.text == "Control Type Create" || breadCrumbItem.text == "Control Type View"
    ) {
      let item: BreadCrumbItem = {
        text: this.getLangVal('admo.master.management'),
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('admo.master.management.controlType'),
        title: "control-type-create"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text == "Control Type Create"
          ? this.getLangVal('admo.master.management.control.type.create')
          : this.getLangVal('admo.master.management.control.type.view'),
      }
      this.items = [item, item2, item3];
    }

    //Organization Mapping
    if (breadCrumbItem.text == "Organization Mapping") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('admo.master.management'),
        title: "organization-mapping-grid"
      }
      let item2: BreadCrumbItem = {
        text: 'Organization Mapping',
      }
      this.items = [item, item2];
    }

    if (breadCrumbItem.text == "Organization Mapping Create"
      || breadCrumbItem.text == "Organization Mapping View"
      || breadCrumbItem.text == "Organization Mapping Edit"
    ) {
      let item: BreadCrumbItem = {
        text: this.getLangVal('admo.master.management'),
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('admo.master.management.Organizationmapping'),
        title: "organization-mapping-grid"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2, item3];
    }

    if (breadCrumbItem.text == "Summary") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('admo.risk.assessment'),
        title: "admo-create-risk-assessment"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('admo.risk.assessment.create'),
        title: "admo-create-risk-assessment"
      }
      let item3: BreadCrumbItem = {
        text: this.getLangVal('admo.risk.assessment.summmary'),
      }
      this.items = [item, item2, item3];
    }


    // Audit Management

    // KRI
    if (breadCrumbItem.text == "Audit Management" || breadCrumbItem.text == "Master Audit Plan") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Audit Management'),
        title: "master-audit-plan"
      }
      let item2: BreadCrumbItem = {
        text: 'Master Audit Plan',
      }
      this.items = [item, item2];
    }

    if (breadCrumbItem.text == "Create Master Audit Plan" ||
      breadCrumbItem.text == "Edit Audit Plan" ||
      breadCrumbItem.text == "View Audit Plan" ||
      breadCrumbItem.text == "Create Master Audit Plan"
    ) {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Audit Management'),
        title: "master-audit-plan"
      }
      let item2: BreadCrumbItem = {
        text: 'Master Audit Plan',
        title: "master-audit-plan"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2, item3];
    }

    if (breadCrumbItem.text == "Risk-Based Internal Audit" 
      ||  breadCrumbItem.text == "Create Individual Audit Plan"
    ) {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Audit Management'),
        title: "master-audit-plan"
      }
      let item2: BreadCrumbItem = {
        text: 'Risk-Based Internal Audit',
        title: "master-audit-plan"
      }
      let item3: BreadCrumbItem = {
        text: breadCrumbItem.text,
      }
      this.items = [item, item2, item3];
    }
    
    

    let commonItems: BreadCrumbItem[] = [
      {
        text: this.getLangVal('admo.risk.assessment'),
        title: "admo-create-risk-assessment"
      },
      {
        text: this.getLangVal('admo.risk.assessment.perform.risk'),
        title: "admo-perform-risk-assessment"
      }
    ];

    if (breadCrumbItem.text === "Perform Risk Assessment") {
      this.items = [...commonItems];
    }

    if (breadCrumbItem.text === "Perform Summary") {
      this.items = [
        ...commonItems,
        {
          text: this.getLangVal('admo.risk.assessment.summmary')
        }
      ];
    }


    let commonItemsReview: BreadCrumbItem[] = [
      {
        text: this.getLangVal('admo.risk.assessment'),
        title: "admo-create-risk-assessment"
      },
      {
        text: this.getLangVal('admo.risk.assessment.review.risk.assessment'),
        title: "admo-review-risk-assessment"
      }
    ];
    if (breadCrumbItem.text === "Review Risk Assessment") {
      this.items = [...commonItemsReview];
    }
    if (breadCrumbItem.text === "Review Summary") {
      this.items = [
        ...commonItemsReview,
        {
          text: this.getLangVal('admo.risk.assessment.summmary')
        }
      ];
    }

    let commonItemsApprove: BreadCrumbItem[] = [
      {
        text: this.getLangVal('admo.risk.assessment'),
        title: "admo-create-risk-assessment"
      },
      {
        text: this.getLangVal('admo.risk.assessment.approve.risk.assessment'),
        title: "admo-approve-risk-assessment"
      }
    ];
    if (breadCrumbItem.text === "Approve Risk Assessment") {
      this.items = [...commonItemsApprove];
    }
    if (breadCrumbItem.text === "Approve Summary" ||breadCrumbItem.text === "Approve Dashboard") {
      this.items = [
        ...commonItemsApprove,
        {
          text: this.getLangVal('admo.risk.assessment.summmary')
        }
      ];
    }
    let commonItemsControl: BreadCrumbItem[] = [
      {
        text: this.getLangVal('admo.risk.assessment'),
        title: "admo-create-risk-assessment"
      }];
      
    let commonItemsActionPlan: BreadCrumbItem[] = [
     ...commonItemsControl,
      {
        text: this.getLangVal('admo.risk.assessment.action.plan'),
        title: "admo-create-action-plan"
      },
      {
        text: this.getLangVal('admo.risk.assessment.create.action.plan'),
        title: "admo-create-action-plan"
      }
    ];
    if (breadCrumbItem.text === "Create Action Plan") {
      this.items = [...commonItemsActionPlan];
    }
    if (breadCrumbItem.text === "Action Summary") {
      this.items = [
        ...commonItemsActionPlan,

        {
          text: this.getLangVal('admo.risk.assessment.summmary')
        }
      ];
    }

    let commonItemsActionTracker: BreadCrumbItem[] = [
      ...commonItemsControl,
      {
        text: this.getLangVal('admo.risk.assessment.action.plan'),
        title: "admo-action-plan-tracker"
      }, {
        text: this.getLangVal('admo.risk.assessment.action.plan.tracker'),
        title: "admo-action-plan-tracker"
      }
    ];
    if (breadCrumbItem.text === "Action Plan Tracker") {
      this.items = [...commonItemsActionTracker];
    }
    if (breadCrumbItem.text === "Action Tracker Summary") {
      this.items = [
        ...commonItemsActionTracker,
        {
          text: this.getLangVal('admo.risk.assessment.summmary')
        }
      ];
    }

      if (breadCrumbItem.text == "Dashboard") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('Dashboard'),
        title: "admo-dashboard"
      }
      
      this.items = [item];
    }
    if (breadCrumbItem.text == "RCSA Report") {
      let item: BreadCrumbItem = {
        text: this.getLangVal('admo.reports'),
        title: "rcsa-report"
      }
      let item2: BreadCrumbItem = {
        text: this.getLangVal('admo.RCSAreport'),
        title: "rcsa-report"
      }
      
      this.items = [item, item2];
    }
    console.log(breadCrumbItem.text)

  }



  getLangVal(langKey: any): string {
    return this.translate.instant(langKey);
  }

}
