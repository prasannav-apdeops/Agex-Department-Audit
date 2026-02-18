import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { MainPageComponent } from './main-page/main-page.component';
import { GroupDetailsComponent } from './user-management/group-details/group-details.component';
import { LoginComponent } from './login/login.component';
import { GroupCreationComponent } from './user-management/group-creation/group-creation.component';
import { UserCreationComponent } from './user-management/user-creation/user-creation.component';
import { UserDetailsComponent } from './user-management/user-details/user-details.component';
import { LdapConfigurationComponent } from './user-management/ldap-configuration/ldap-configuration.component';
import { BulkUserCreationComponent } from './user-management/bulk-user-creation/bulk-user-creation.component';
import { AuthGaurdService as AuthGuard } from './services/auth-gaurd.service';
import { SideNavbarComponent } from './side-navbar/side-navbar.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { DashboardComponent } from './dashboard/dashboard/dashboard.component';

import { NotFoundComponent } from './not-found/not-found.component';
import { ErmUniqueIdGridComponent } from './ERM-Unique-id/erm-unique-id-grid/erm-unique-id-grid.component';
import { ErmUniqueIdCreateComponent } from './ERM-Unique-id/erm-unique-id-create/erm-unique-id-create.component';
import { KriUniqueIdCreateComponent } from './kri-unique-id/kri-unique-id-create/kri-unique-id-create.component';
import { KriUniqueIdGridComponent } from './kri-unique-id/kri-unique-id-grid/kri-unique-id-grid.component';
import { ErmUniqueDashboardComponent } from './erm-unique-dashboard/erm-unique-dashboard.component';
import { CreateOrganizationComponent } from './user-management/create-organization/create-organization.component';
import { DepartmentMappingComponent } from './user-management/department-mapping/department-mapping.component';
import { CreateOrganizationGridComponent } from './user-management/create-organization-grid/create-organization-grid.component';
import { DepartmentMappingGridComponent } from './user-management/department-mapping-grid/department-mapping-grid.component';
import { DepartmentMasterGridComponent } from './user-management/department-master-grid/department-master-grid.component';
import { DepartmentMasterComponent } from './user-management/department-master/department-master.component';
import { WorkflowMappingGridComponent } from './user-management/workflow-mapping-grid/workflow-mapping-grid.component';
import { WorkflowMappingComponent } from './user-management/workflow-mapping/workflow-mapping.component';
import { LocationMasterGridComponent } from './user-management/location-master-grid/location-master-grid.component';
import { LocationMasterComponent } from './user-management/location-master/location-master.component';
import { CountryMasterGridComponent } from './user-management/country-master-grid/country-master-grid.component';
import { CountryMasterComponent } from './user-management/country-master/country-master.component';
import { RemainderMappingComponent } from './user-management/remainder-mapping/remainder-mapping.component';
import { AlertNotificationComponent } from './user-management/alert-notification/alert-notification.component';

import { FinancialYearGridComponent } from './master/financial-year-grid/financial-year-grid.component';
import { FinancialPeriodGridComponent } from './master/financial-period-grid/financial-period-grid.component';
import { RiskCategoryComponent } from './master/risk-category/risk-category.component';
import { RiskOwnerComponent } from './master/risk-owner/risk-owner.component';
import { OrganizationGridComponent } from './master/organization-grid/organization-grid.component';
import { DepartmentGridComponent } from './master/department-grid/department-grid.component';
import { CreateEditOrganizationComponent } from './master/create-edit-organization/create-edit-organization.component';
import { DepartmentCreateComponent } from './master/department-create/department-create.component';
import { FinancialYearCreateComponent } from './master/financial-year-create/financial-year-create.component';
import { FinancialPeriodCreateComponent } from './master/financial-period-create/financial-period-create.component';
import { RiskOwnerCreateComponent } from './master/risk-owner-create/risk-owner-create.component';
import { RiskCategoryCreateComponent } from './master/risk-category-create/risk-category-create.component';

import { ViewKriLuluComponent } from './kri-lulu/view-kri-lulu/view-kri-lulu.component';
import { CreateKriLuluComponent } from './kri-lulu/create-kri-lulu/create-kri-lulu.component';
import { MapKriLuluComponent } from './kri-lulu/map-kri-lulu/map-kri-lulu.component';
import { UpdateKriMetricsLuluComponent } from './kri-lulu/update-kri-metrics-lulu/update-kri-metrics-lulu.component';
import { ViewKriGridLuluComponent } from './kri-lulu/view-kri-grid-lulu/view-kri-grid-lulu.component';
import { MapKriMetricsLuluComponent } from './kri-lulu/map-kri-metrics-lulu/map-kri-metrics-lulu.component';

import { CreateRiskAssessmentComponent } from './risk-assessment-control-effectiveness/create-risk-assessment/create-risk-assessment.component';
import { PerformPeriodicRiskAssessmentGridComponent } from './risk-assessment-control-effectiveness/perform-periodic-risk-assessment-grid/perform-periodic-risk-assessment-grid.component';
import { ApprovalRiskAssessmentGridComponent } from './risk-assessment-control-effectiveness/approval-risk-assessment-grid/approval-risk-assessment-grid.component';
import { ControlEffectivenessRiskAssessmentGridComponent } from './risk-assessment-control-effectiveness/control-effectiveness-risk-assessment-grid/control-effectiveness-risk-assessment-grid.component';
import { RiskAssessmentControlDetailsComponent } from './risk-assessment-control-effectiveness/risk-assessment-control-details/risk-assessment-control-details.component';
import { ViewGroupComponent } from './user-management/view-group/view-group.component';
import { EditGroupComponent } from './user-management/edit-group/edit-group.component';
import { KriReportComponent } from './kri-lulu/kri-report/kri-report.component';
import { KriDashboardComponent } from './dashboard/kri-dashboard/kri-dashboard.component';
import { RcsaReportsComponent } from './risk-assessment-control-effectiveness/rcsa-reports/rcsa-reports.component';
import { RiskRegisterViewComponent } from './risk-assessment-control-effectiveness/risk-register-view/risk-register-view.component';

import { RiskLibraryStandaloneComponent } from './library/risk-library-standalone/risk-library-standalone.component';
import { ControlLibraryStandaloneComponent } from './library/control-library-standalone/control-library-standalone.component';
import { ControlLibraryStandaloneBulkComponent } from './library/control-library-standalone-bulk/control-library-standalone-bulk.component';
import { RiskLibraryStandaloneBulkComponent } from './library/risk-library-standalone-bulk/risk-library-standalone-bulk.component';
import { RiskLibraryStandaloneGridComponent } from './library/risk-library-standalone-grid/risk-library-standalone-grid.component';
import { ControlLibraryStandaloneGridComponent } from './library/control-library-standalone-grid/control-library-standalone-grid.component';
import { InherantHeatmapListRcsaComponent } from './dashboard/inherant-heatmap-list-rcsa/inherant-heatmap-list-rcsa.component';
import { ResidualHeatmapListRcsaComponent } from './dashboard/residual-heatmap-list-rcsa/residual-heatmap-list-rcsa.component';
import { CategoryWeightageComponent } from './master/category-weightage/category-weightage.component';
import { SubCategoryWeightageComponent } from './master/sub-category-weightage/sub-category-weightage.component';
import { EwraRiskCategoryComponent } from './EWRA-Dashboard/ewra-risk-category/ewra-risk-category.component';
import { EwraRiskSubCategoryComponent } from './EWRA-Dashboard/ewra-risk-sub-category/ewra-risk-sub-category.component';
import { CtrlLibUniqueIdCreateComponent } from './control-lib-unique-id/ctrl-lib-unique-id-create/ctrl-lib-unique-id-create.component';
import { CtrlLibUniqueIdGridComponent } from './control-lib-unique-id/ctrl-lib-unique-id-grid/ctrl-lib-unique-id-grid.component';
import { OrganizationMasterComponent } from './master-management/organization-master/organization-master.component';
import { LevelCreateComponent } from './master-management/organization-master/level-create/level-create.component';
import { OrganizationMappingComponent } from './master-management/organization-mapping/organization-mapping.component';
import { ControlTypeComponent } from './master-management/control-type/control-type.component';
import { RiskCategoryMasterComponent } from './master-management/risk-category-master/risk-category-master.component';
import { OrganizationMappingCreateComponent } from './master-management/organization-mapping-create/organization-mapping-create.component';
import { RiskCategoryMasterCreateComponent } from './master-management/risk-category-master-create/risk-category-master-create.component';
import { ControlTypeCreateComponent } from './master-management/control-type-create/control-type-create.component';
import { AdmoCreateRiskAssessmentComponent } from './admo-rcsa/admo-create-risk-assessment/admo-create-risk-assessment.component';
import { AdmoActivityObjectiveComponent } from './admo-rcsa/admo-activity-objective/admo-activity-objective.component';
import { AdmoPerformRiskSummaryComponent } from './admo-rcsa/admo-perform-risk-summary/admo-perform-risk-summary.component';
import { AdmoPerformRiskDetailsComponent } from './admo-rcsa/admo-perform-risk-details/admo-perform-risk-details.component';
import { AdmoReviewRiskAssessmentSummaryComponent } from './admo-rcsa/admo-review-risk-assessment-summary/admo-review-risk-assessment-summary.component';
import { AdmoReviewRiskAssessmentDetailsComponent } from './admo-rcsa/admo-review-risk-assessment-details/admo-review-risk-assessment-details.component';
import { AdmoResidualReviewDetailsComponent } from './admo-rcsa/admo-residual-review-details/admo-residual-review-details.component';
import { AdmoApprovalRiskSummaryComponent } from './admo-rcsa/admo-approval-risk-summary/admo-approval-risk-summary.component';
import { AdmoApprovalRiskDetailsComponent } from './admo-rcsa/admo-approval-risk-details/admo-approval-risk-details.component';
import { AdmoCreateActionPlanGridComponent } from './admo-rcsa/admo-create-action-plan-grid/admo-create-action-plan-grid.component';
import { AdmoActionTrackerPlansComponent } from './admo-rcsa/admo-action-tracker-plans/admo-action-tracker-plans.component';
import { AdmoApprovalDashbordComponent } from './admo-rcsa/admo-approval-dashbord/admo-approval-dashbord.component';
import { AuditProfileCreateComponent } from './master-management/audit-profile-create/audit-profile-create.component';
import { AuditProfileComponent } from './master-management/audit-profile/audit-profile.component';

import { RiskClassificationComponent } from './master-management/risk-classification/risk-classification.component';
import { RiskClassificationCreateComponent } from './master-management/risk-classification-create/risk-classification-create.component';
import { MasterAuditPlanComponent } from './audit-management/master-audit-plan/master-audit-plan.component';
import { CreateMasterAuditPlanComponent } from './audit-management/create-master-audit-plan/create-master-audit-plan.component';
import { MapCreatedAuditPlanComponent } from './audit-management/map-created-audit-plan/map-created-audit-plan.component';
import { CreateIndividualApComponent } from './audit-management/create-individual-ap/create-individual-ap.component';
import { IndividualApGridComponent } from './audit-management/individual-ap-grid/individual-ap-grid.component';
import { AddDetailsComponent } from './audit-management/map-created-audit-plan/detailed-audit-scope/add-details/add-details.component';
import { ViewEditDetailsComponent } from './audit-management/map-created-audit-plan/detailed-audit-scope/view-edit-details/view-edit-details.component';
import { AuditExecuteComponent } from './audit-management/audit-execute/audit-execute/audit-execute.component';
import { RcmBasicComponent } from './audit-management/audit-execute/audit-management-basic/rcm-basic/rcm-basic.component';
import { IapListComponent } from './audit-management/iap-list/iap-list.component';
import { AddFindingsComponent } from './audit-management/audit-reports/report-findings/add-findings/add-findings.component';
import { ViewAllFindingsWithAddComponent } from './audit-management/audit-reports/report-findings/view-all-findings-with-add/view-all-findings-with-add.component';
import { AddMgmtCommentsComponent } from './audit-management/audit-reports/management-comments/add-mgmt-comments/add-mgmt-comments.component';
import { FillSurveyComponent } from './audit-management/audit-reports/survey-report/fill-survey/fill-survey.component';
import { AdmoRcsaReportsComponent } from './admo-rcsa/admo-rcsa-reports/admo-rcsa-reports.component';
import { DepartmentRiskAssessmentComponent } from './audit-management/department-audit/department-risk-assessment/department-risk-assessment.component';
import { RiskAddInfoComponent } from './audit-management/department-audit/department-risk-assessment/risk-add-info/risk-add-info.component';
import { ReviewRiskAssessmentComponent } from './audit-management/department-audit/department-review-risk-assessment/review-risk-assessment.component';
import { ReviewRiskSummaryComponent } from './audit-management/department-audit/department-review-risk-assessment/review-risk-summary/review-risk-summary.component';
import { ApproveRiskAssessmentComponent } from './audit-management/department-audit/department-approve-risk-assessment/approve-risk-assessment.component';
import { ApproveRiskSummaryComponent } from './audit-management/department-audit/department-approve-risk-assessment/approve-risk-summary/approve-risk-summary.component';
import { DepartmentRiskScoreComponent } from './audit-management/department-audit/department-risk-score/department-risk-score.component';
import { DepartmentScoreCardComponent } from './audit-management/department-audit/department-score-card/department-score-card.component';
import { DepartmentAuditPlanComponent } from './audit-management/department-audit/department-audit-plan/department-audit-plan.component';
import { DepartmentApproveAuditPlanComponent } from './audit-management/department-audit/department-approve-audit-plan/department-approve-audit-plan.component';
import { createAuditPlanComponent } from './audit-management/department-audit/department-audit-plan/create-audit-plan/create-audit-plan.component';
import { DepartmentAuditEngagementPlanComponent } from './audit-management/department-audit/department-audit-engagement-plan/department-audit-engagement-plan.component';
import { EngagementPlanSummaryComponent } from './audit-management/department-audit/department-audit-engagement-plan/engagement-plan-summary/engagement-plan-summary.component';

const routes = [
  {
    path: 'main-page',
    component: MainPageComponent,
    data: {
      breadcrumb: 'Main Page',
      expectedRoles: [
        'ROLE_USER_WRITE',
        'ROLE_USER_READ',
        'ROLE_CNFG_READ',
        'ROLE_CNFG_WRITE',
        'ROLE_GROUP_WRITE',
      ],
    },
  },

  {
    text: 'Master Management',
    icon: 'k-i-gears k-i-cogs kendo-icon',
    path: 'master-management',
    module: 'ERM',
    data: {
      breadcrumb: 'Master Management',
      expectedRoles: ['ADMO_MASTER_MGM_TAB'],
    },
    level: 0,
    expanded: false,
    selected: false,
    child: true,
    children: [
      {
        text: 'Organization Master',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Organization Master',
          expectedRoles: ['ADMO_ROLE_ORG_R_ERM', 'ADMO_ROLE_ORG_W_ERM'],
        },
        path: 'side-navbar/organization-master-grid',
        component: OrganizationMasterComponent,
      },
      {
        text: 'Organization Mapping',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Organization Mapping',
          expectedRoles: ['ADMO_ROLE_ORGM_R_ERM', 'ADMO_ROLE_ORGM_W_ERM'],
        },
        path: 'side-navbar/organization-mapping-grid',
        component: OrganizationMappingComponent,
      },
      {
        text: 'Risk Type',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Risk Type',
          expectedRoles: ['ADMO_ROLE_RT_R_ERM', 'ADMO_ROLE_RT_W_ERM'],
        },
        path: 'side-navbar/risk-category-master-grid',
        component: RiskCategoryMasterComponent,
      },
      {
        text: 'Control Type',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Control Type',
          expectedRoles: ['ADMO_ROLE_CT_R_ERM', 'ADMO_ROLE_CT_W_ERM'],
        },
        path: 'side-navbar/control-type-grid',
        component: ControlTypeComponent,
      },
      {
        text: 'Risk Classification',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Risk Classification',
          expectedRoles: ['ADMO_ROLE_RC_R_ERM', 'ADMO_ROLE_RC_W_ERM'],
        },
        path: 'side-navbar/risk-classification-grid',
        component: RiskClassificationComponent,
      },
      {
        text: 'Audit Profile Management',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Audit Profile Management',
          expectedRoles: ['ADMO_ROLE_AP_R_ERM', 'ADMO_ROLE_AP_W_ERM'],
        },
        path: 'side-navbar/audit-profile-grid',
        component: AuditProfileComponent,
      },
    ],
  },

  {
    text: 'Risk Assessment',
    icon: 'k-i-track-changes-accept kendo-icon',
    path: 'risk-assessment',
    module: 'ERM',
    data: {
      breadcrumb: 'Register',
      expectedRoles: ['ROLE_RCSA_R_ERM'],
    },
    level: 0,
    expanded: false,
    selected: false,
    child: true,
    children: [
      {
        text: 'Create Risk Assessment',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Create Risk Assessment',
          expectedRoles: ['ADMO_ROLE_CRA_R_ERM', 'ADMO_ROLE_CRA_W_ERM'],
        },
        path: 'side-navbar/admo-create-risk-assessment',
        component: AdmoCreateRiskAssessmentComponent,
      },
      {
        text: 'Perform Risk Assessment',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Perform Risk Assessment',
          expectedRoles: ['ADMO_ROLE_PRA_R_ERM', 'ADMO_ROLE_PRA_W_ERM'],
        },
        path: 'side-navbar/admo-perform-risk-assessment',
        component: AdmoPerformRiskSummaryComponent,
      },
      {
        text: 'Review Risk Assessment',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Review Risk Assessment',
          expectedRoles: ['ADMO_ROLE_RRA_R_ERM', 'ADMO_ROLE_RRA_W_ERM'],
        },
        path: 'side-navbar/admo-review-risk-assessment',
        component: AdmoReviewRiskAssessmentSummaryComponent,
      },
      {
        text: 'Approve Risk Assessment',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Approval Risk Assessment',
          expectedRoles: ['ADMO_ROLE_ARA_R_ERM', 'ADMO_ROLE_ARA_W_ERM'],
        },
        path: 'side-navbar/admo-approve-risk-assessment',
        component: AdmoApprovalRiskSummaryComponent,
      },
      {
        text: 'Create Action Plan',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Create Action Plan',
          expectedRoles: ['ADMO_ROLE_CAP_R_ERM', 'ADMO_ROLE_CAP_W_ERM'],
        },
        path: 'side-navbar/admo-create-action-plan',
        component: AdmoCreateActionPlanGridComponent,
      },
      {
        text: 'Action Plan Tracker',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Action Plan Tracker',
          expectedRoles: ['ADMO_ROLE_APT_R_ERM', 'ADMO_ROLE_APT_W_ERM'],
        },
        path: 'side-navbar/admo-action-plan-tracker',
        component: AdmoApprovalRiskSummaryComponent,
      },
    ],
  },
  {
    text: 'Audit Management',
    icon: 'k-i-report-header-section',
    path: 'audit',
    module: 'ERM',
    data: {
      breadcrumb: 'Audit Management',
      // expectedRoles: ['ADMO_AUDIT_MGM_TAB'],
      expectedRoles: ['ROLE_CRA_R_ERM'],
    },
    level: 0,
    expanded: false,
    selected: false,
    child: true,
    children: [
      {
        text: 'Master Audit Plan',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Master Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'side-navbar/master-audit-plan',
        component: MasterAuditPlanComponent,
      },
      {
        text: 'Individual Audit Plan',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Individual Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'side-navbar/iap-list',
        component: IapListComponent,
      },
      {
        text: 'Department Risk Assessment',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Department Risk Assessment',
        },
        path: 'side-navbar/department-risk-assessment',
        component: DepartmentRiskAssessmentComponent,
      },
      {
        text: 'Review Risk Assessment',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Review Risk Assessment',
        },
        path: 'side-navbar/review-risk-assessment',
        component: ReviewRiskAssessmentComponent,
      },
      {
        text: 'Approve Risk Assessment',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Approve Risk Assessment',
        },
        path: 'side-navbar/approve-risk-assessment',
        component: ApproveRiskAssessmentComponent,
      },
      {
        text: 'Audit Plan',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'side-navbar/audit-plan',
        component: DepartmentAuditPlanComponent,
      },
       {
        text: 'Approve Audit Plan',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Approve Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'side-navbar/approve-audit-plan',
        component: DepartmentApproveAuditPlanComponent,
      },
      {
        text: 'Department Audit Engagement Plan',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Department Audit Engagement Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'side-navbar/department-audit-engagement-plan',
        component: DepartmentAuditEngagementPlanComponent,
      },
      //  {
      //   text: 'Department Risk Score',
      //   icon: 'k-i-arrow-right kendo-icon',
      //   level: 1,
      //   selected: false,
      //   data: {
      //     breadcrumb: 'Department Risk Score',
      //   },
      //   path: 'side-navbar/department-risk-score',
      //   component: DepartmentRiskScoreComponent,
      // },
      
    ],
  },

  {
    text: 'Dashboards',
    icon: 'fas fa-home',
    path: 'risk-assessment',
    module: 'ERM',
    data: {
      breadcrumb: 'Reports',
      expectedRoles: ['ROLE_DB_R_ERM'],
    },
    level: 0,
    expanded: false,
    selected: false,
    child: true,
    children: [
      {
        text: 'Risk Heatmap',
        icon: 'fas fa-home',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'Inherent & Residual Heat Map',
          expectedRoles: ['ROLE_DB_R_ERM'],
        },
        path: 'side-navbar/admo-dashboard',
        component: DashboardComponent,
      },
    ],
  },

  {
    text: 'Reports',
    icon: 'k-i-arrow-right kendo-icon',
    path: 'risk-assessment',
    module: 'ERM',
    data: {
      breadcrumb: 'Reports',
      expectedRoles: ['ADMO_REPORTS_TAB'],
    },
    level: 0,
    expanded: false,
    selected: false,
    child: true,
    children: [
      {
        text: 'RCSA Report',
        icon: 'k-i-arrow-right kendo-icon',
        level: 1,
        selected: false,
        data: {
          breadcrumb: 'RCSA Report',
          expectedRoles: ['ADMO_REPORTS_TAB'],
        },
        path: 'side-navbar/rcsa-report',
        component: AdmoRcsaReportsComponent,
      },
    ],
  },

  // { path: "header", component: HeaderComponent },
  { path: 'login', component: LoginComponent },
  { path: '', component: LoginComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  {
    path: 'side-navbar',
    component: SideNavbarComponent,
    children: [
      {
        text: 'Group Details',
        data: {
          breadcrumb: 'Group Details',
          expectedRoles: ['ROLE_GROUP_READ'],
        },
        path: 'group-details',
        component: GroupDetailsComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'User Details',
        data: { breadcrumb: 'User Details', expectedRoles: ['ROLE_USER_READ'] },
        path: 'user-details',
        component: UserDetailsComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Create User',
        data: { breadcrumb: 'Create User', expectedRoles: ['ROLE_USER_WRITE'] },
        path: 'create-user',
        component: UserCreationComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'View User ',
        data: { breadcrumb: 'View User', expectedRoles: ['ROLE_USER_READ'] },
        path: 'view-user',
        component: UserCreationComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Edit User',
        data: { breadcrumb: 'Edit User', expectedRoles: ['ROLE_USER_WRITE'] },
        path: 'edit-user',
        component: UserCreationComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Create Bulk Users',
        data: {
          breadcrumb: 'Create Bulk Users',
          expectedRoles: ['ROLE_USER_WRITE'],
        },
        path: 'create-bulk-users',
        component: BulkUserCreationComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Configuration',
        data: {
          breadcrumb: 'Configuration',
          expectedRoles: ['ROLE_CNFG_READ', 'ROLE_CNFG_WRITE'],
        },
        path: 'ldap-configuration',
        component: LdapConfigurationComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Create Group',
        data: {
          breadcrumb: 'Create Group',
          expectedRoles: ['ROLE_GROUP_WRITE'],
        },
        path: 'create-group',
        component: GroupCreationComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'View Group ',
        data: { breadcrumb: 'View Group', expectedRoles: ['ROLE_GROUP_READ'] },
        path: 'view-group',
        component: ViewGroupComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Edit Group',
        data: { breadcrumb: 'Edit Group', expectedRoles: ['ROLE_GROUP_WRITE'] },
        path: 'edit-group',
        component: EditGroupComponent,
        canActivate: [AuthGuard],
      },

      {
        text: 'Organization Details',
        data: {
          breadcrumb: 'Organization Details',
          expectedRoles: ['ADMO_ROLE_ORG_R_ERM'],
        },
        path: 'organization-grid',
        component: CreateOrganizationGridComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Create Organization',
        data: {
          breadcrumb: 'Create Organization',
          expectedRoles: ['ADMO_ROLE_ORG_R_ERM'],
        },
        path: 'organization-creation',
        component: CreateOrganizationComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'View Organization',
        data: {
          breadcrumb: 'View Organization',
          expectedRoles: ['ADMO_ROLE_ORG_R_ERM'],
        },
        path: 'organization-view',
        component: CreateOrganizationComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Edit Organization',
        data: {
          breadcrumb: 'Edit Organization',
          expectedRoles: ['ADMO_ROLE_ORG_R_ERM', 'ROLE_ORGANIZATION_WRITE'],
        },
        path: 'organization-edit',
        component: CreateOrganizationComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Department Details',
        data: {
          breadcrumb: 'Department Details',
          expectedRoles: ['ROLE_DEPARTMENT_READ'],
        },
        path: 'department-grid',
        component: DepartmentMasterGridComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Create Department',
        data: {
          breadcrumb: 'Create Department',
          expectedRoles: ['ROLE_DEPARTMENT_READ', 'ROLE_DEPARTMENT_WRITE'],
        },
        path: 'department-creation',
        component: DepartmentMasterComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'View Department',
        data: {
          breadcrumb: 'View Department',
          expectedRoles: ['ROLE_DEPARTMENT_READ'],
        },
        path: 'department-view',
        component: DepartmentMasterComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Edit Department',
        data: {
          breadcrumb: 'Edit Department',
          expectedRoles: ['ROLE_DEPARTMENT_READ', 'ROLE_DEPARTMENT_WRITE'],
        },
        path: 'department-edit',
        component: DepartmentMasterComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Location Details',
        data: {
          breadcrumb: 'Location Details',
          expectedRoles: ['ROLE_LOCATION_READ'],
        },
        path: 'location-grid',
        component: LocationMasterGridComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Create Location',
        data: {
          breadcrumb: 'Create Location',
          expectedRoles: ['ROLE_LOCATION_READ', 'ROLE_LOCATION_WRITE'],
        },
        path: 'location-creation',
        component: LocationMasterComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'View Location',
        data: {
          breadcrumb: 'View Location',
          expectedRoles: ['ROLE_LOCATION_READ'],
        },
        path: 'location-view',
        component: LocationMasterComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Edit Location',
        data: {
          breadcrumb: 'Edit Location',
          expectedRoles: ['ROLE_LOCATION_READ', 'ROLE_LOCATION_WRITE'],
        },
        path: 'location-edit',
        component: LocationMasterComponent,
        canActivate: [AuthGuard],
      },

      {
        text: 'Country Details',
        data: { breadcrumb: 'Country Details', expectedRoles: [] },
        path: 'country-grid',
        component: CountryMasterGridComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Create Country',
        data: { breadcrumb: 'Create Country', expectedRoles: [] },
        path: 'country-creation',
        component: CountryMasterComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'View Country',
        data: { breadcrumb: 'View Country', expectedRoles: [] },
        path: 'country-view',
        component: CountryMasterComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Edit Country',
        data: { breadcrumb: 'Edit Country', expectedRoles: [] },
        path: 'country-edit',
        component: CountryMasterComponent,
        canActivate: [AuthGuard],
      },

      {
        text: 'Department Mapping',
        data: {
          breadcrumb: 'Department Mapping',
          expectedRoles: ['ROLE_DEPARTMENT_MAPPING_READ'],
        },
        path: 'department-mapping-grid',
        component: DepartmentMappingGridComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Create Department Mapping',
        data: {
          breadcrumb: 'Create Department Mapping',
          expectedRoles: ['ROLE_DEPARTMENT_MAPPING_READ'],
        },
        path: 'department-mapping-creation',
        component: DepartmentMappingComponent,
        canActivate: [AuthGuard],
      },

      {
        text: 'Workflow Mapping',
        data: {
          breadcrumb: 'Workflow Mapping',
          expectedRoles: [
            'ROLE_WORKFLOW_MAPPING_READ',
            'ROLE_WORKFLOW_MAPPING_WRITE',
          ],
        },
        path: 'workflow-mapping-grid',
        component: WorkflowMappingGridComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Create Workflow Mapping',
        data: {
          breadcrumb: 'Create Workflow Mapping',
          expectedRoles: [
            'ROLE_WORKFLOW_MAPPING_READ',
            'ROLE_WORKFLOW_MAPPING_WRITE',
          ],
        },
        path: 'workflow-mapping-creation',
        component: WorkflowMappingComponent,
        canActivate: [AuthGuard],
      },

      {
        text: 'Dashboard',
        data: { breadcrumb: 'Dashboard', expectedRoles: ['ROLE_DB_R_ERM'] },
        path: 'admo-dashboard',
        component: DashboardComponent,
      },

      {
        text: 'Create Unique ID',
        data: {
          breadcrumb: 'Create Unique ID',
          expectedRoles: ['ROLE_ERM_UNIQUE_ID_READ'],
        },
        path: 'erm-create-unique-id',
        component: ErmUniqueIdCreateComponent,
      },
      {
        text: 'Risk Unique ID',
        data: {
          breadcrumb: 'Risk Unique ID',
          expectedRoles: ['ROLE_ERM_UNIQUE_ID_READ'],
        },
        path: 'erm-unique-id-grid',
        component: ErmUniqueIdGridComponent,
      },
      {
        text: 'View Unique ID',
        data: {
          breadcrumb: 'View Unique ID',
          expectedRoles: ['ROLE_ERM_UNIQUE_ID_READ'],
        },
        path: 'view-erm-create-unique-id',
        component: ErmUniqueIdCreateComponent,
      },
      {
        text: 'Edit Unique ID',
        data: {
          breadcrumb: 'Edit Unique ID',
          expectedRoles: ['ROLE_ERM_UNIQUE_ID_READ'],
        },
        path: 'edit-erm-create-unique-id',
        component: ErmUniqueIdCreateComponent,
      },

      {
        text: 'Create Unique ID',
        data: {
          breadcrumb: 'Create Unique ID',
          expectedRoles: ['ROLE_UID_R_ERM'],
        },
        path: 'kri-create-unique-id',
        component: KriUniqueIdCreateComponent,
      },
      {
        text: 'KRI Unique ID',
        data: {
          breadcrumb: 'KRI Unique ID',
          expectedRoles: ['ROLE_UID_R_ERM'],
        },
        path: 'kri-unique-id-grid',
        component: KriUniqueIdGridComponent,
      },
      {
        text: 'View Unique ID',
        data: {
          breadcrumb: 'View Unique ID',
          expectedRoles: ['ROLE_UID_R_ERM'],
        },
        path: 'view-kri-create-unique-id',
        component: KriUniqueIdCreateComponent,
      },
      {
        text: 'Edit Unique ID',
        data: {
          breadcrumb: 'Edit Unique ID',
          expectedRoles: ['ROLE_UID_R_ERM'],
        },
        path: 'edit-kri-create-unique-id',
        component: KriUniqueIdCreateComponent,
      },

      {
        text: 'Unique ID',
        data: { breadcrumb: 'Unique ID', expectedRoles: [] },
        path: 'erm-uniqueid-dashboard',
        component: ErmUniqueDashboardComponent,
      },

      //ITRM reports
      {
        text: 'Reminder Mapping',
        data: {
          breadcrumb: 'Reminder Mapping',
          expectedRoles: ['ROLE_DEPARTMENT_MAPPING_READ'],
        },
        path: 'remainder-mapping',
        component: RemainderMappingComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Alert Notification',
        data: {
          breadcrumb: 'Alert Notification',
          expectedRoles: ['ROLE_POLICY_PERIODIC_REVIEW_READ'],
        },
        path: 'alert-notification',
        component: AlertNotificationComponent,
      },

      //  Master Data
      {
        text: 'Financial Year',
        data: {
          breadcrumb: 'Financial Year',
          expectedRoles: ['ROLE_FY_R_ERM'],
        },
        path: 'view-financial-year-grid',
        component: FinancialYearGridComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Organization',
        data: { breadcrumb: 'Organization', expectedRoles: ['ROLE_ORG_R_ERM'] },
        path: 'view-organization-grid',
        component: OrganizationGridComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Department',
        data: { breadcrumb: 'Department', expectedRoles: ['ROLE_DPT_R_ERM'] },
        path: 'view-department-grid',
        component: DepartmentGridComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Financial Period',
        data: {
          breadcrumb: 'Financial Period',
          expectedRoles: ['ROLE_FP_R_ERM'],
        },
        path: 'view-financial-period-grid',
        component: FinancialPeriodGridComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Risk Category',
        data: { breadcrumb: 'Risk Category', expectedRoles: ['ROLE_RC_R_ERM'] },
        path: 'view-risk-category-grid',
        component: RiskCategoryComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Risk Owner',
        data: { breadcrumb: 'Risk Owner', expectedRoles: ['ROLE_RO_R_ERM'] },
        path: 'view-risk-owner-grid',
        component: RiskOwnerComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Create Organization',
        data: {
          breadcrumb: 'Create Organization',
          expectedRoles: ['ROLE_ORG_W_ERM'],
        },
        path: 'creation-organization',
        component: CreateEditOrganizationComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'View Organization',
        data: {
          breadcrumb: 'View Organization',
          expectedRoles: ['ROLE_ORG_R_ERM'],
        },
        path: 'view-organization',
        component: CreateEditOrganizationComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Edit Organization',
        data: {
          breadcrumb: 'Edit Organization',
          expectedRoles: ['ROLE_ORG_W_ERM'],
        },
        path: 'edit-organization',
        component: CreateEditOrganizationComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Create Department',
        data: {
          breadcrumb: 'Create Department',
          expectedRoles: ['ROLE_DPT_W_ERM'],
        },
        path: 'create-department-master',
        component: DepartmentCreateComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'View Department',
        data: {
          breadcrumb: 'View Department',
          expectedRoles: ['ROLE_DPT_R_ERM'],
        },
        path: 'view-department-master',
        component: DepartmentCreateComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Edit Department',
        data: {
          breadcrumb: 'Edit Department',
          expectedRoles: ['ROLE_DPT_W_ERM'],
        },
        path: 'edit-department-master',
        component: DepartmentCreateComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Risk Category Weightage',
        data: {
          breadcrumb: 'Risk Category Weightage',
          expectedRoles: ['ROLE_RCW_R_ERM'],
        },
        path: 'view-risk-category-weightage',
        component: CategoryWeightageComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Risk Sub Category Weightage',
        data: {
          breadcrumb: 'Risk Sub Category Weightage',
          expectedRoles: ['ROLE_RSCW_R_ERM'],
        },
        path: 'view-risk-sub-category-weightage',
        component: SubCategoryWeightageComponent,
        canActivate: [AuthGuard],
      },

      {
        text: 'Create Financial Year',
        data: {
          breadcrumb: 'Create Financial Year',
          expectedRoles: ['ROLE_FY_W_ERM'],
        },
        path: 'create-financial-year-master',
        component: FinancialYearCreateComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'View Financial Year',
        data: {
          breadcrumb: 'View Financial Year',
          expectedRoles: ['ROLE_FY_R_ERM'],
        },
        path: 'view-financial-year-master',
        component: FinancialYearCreateComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Edit Financial Year',
        data: {
          breadcrumb: 'Edit Financial Year',
          expectedRoles: ['ROLE_FY_W_ERM'],
        },
        path: 'edit-financial-year-master',
        component: FinancialYearCreateComponent,
        canActivate: [AuthGuard],
      },

      {
        text: 'Create Financial Period',
        data: {
          breadcrumb: 'Create Financial Period',
          expectedRoles: ['ROLE_FP_W_ERM'],
        },
        path: 'create-financial-period-master',
        component: FinancialPeriodCreateComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'View Financial Period',
        data: {
          breadcrumb: 'View Financial Period',
          expectedRoles: ['ROLE_FP_R_ERM'],
        },
        path: 'view-financial-period-master',
        component: FinancialPeriodCreateComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Edit Financial Period',
        data: {
          breadcrumb: 'Edit Financial Period',
          expectedRoles: ['ROLE_FP_W_ERM'],
        },
        path: 'edit-financial-period-master',
        component: FinancialPeriodCreateComponent,
        canActivate: [AuthGuard],
      },

      {
        text: 'Create Risk Owner',
        data: {
          breadcrumb: 'Create Risk Owner',
          expectedRoles: ['ROLE_RO_W_ERM'],
        },
        path: 'create-risk-owner-master',
        component: RiskOwnerCreateComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'View Risk Owner',
        data: {
          breadcrumb: 'View Risk Owner',
          expectedRoles: ['ROLE_RO_R_ERM'],
        },
        path: 'view-risk-owner-master',
        component: RiskOwnerCreateComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Edit Risk Owner',
        data: {
          breadcrumb: 'Edit Risk Owner',
          expectedRoles: ['ROLE_RO_W_ERM'],
        },
        path: 'edit-risk-owner-master',
        component: RiskOwnerCreateComponent,
        canActivate: [AuthGuard],
      },

      {
        text: 'Edit Risk Category',
        data: {
          breadcrumb: 'Edit Risk Category',
          expectedRoles: ['ROLE_RC_W_ERM'],
        },
        path: 'edit-risk-category-master',
        component: RiskCategoryCreateComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Create Risk Category',
        data: {
          breadcrumb: 'Create Risk Category',
          expectedRoles: ['ROLE_RC_W_ERM'],
        },
        path: 'create-risk-category-master',
        component: RiskCategoryCreateComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'View Risk Category',
        data: {
          breadcrumb: 'View Risk Category',
          expectedRoles: ['ROLE_RC_R_ERM'],
        },
        path: 'view-risk-category-master',
        component: RiskCategoryCreateComponent,
        canActivate: [AuthGuard],
      },

      //KRI for LULU
      {
        text: 'Key Risk Indicator',
        data: {
          breadcrumb: 'Key Risk Indicator',
          expectedRoles: ['ROLE_CKRI_R_ERM', 'ROLE_CKRI_W_ERM'],
        },
        path: 'kri',
        component: ViewKriLuluComponent,
      },
      {
        text: 'Create KRI',
        data: {
          breadcrumb: 'Create KRI',
          expectedRoles: ['ROLE_CKRI_R_ERM', 'ROLE_CKRI_W_ERM'],
        },
        path: 'create-kri',
        component: CreateKriLuluComponent,
      },
      {
        text: 'View KRI',
        data: {
          breadcrumb: 'View KRI',
          expectedRoles: ['ROLE_CKRI_R_ERM', 'ROLE_CKRI_W_ERM'],
        },
        path: 'view-kri',
        component: CreateKriLuluComponent,
      },
      {
        text: 'Edit KRI',
        data: {
          breadcrumb: 'Edit KRI',
          expectedRoles: ['ROLE_CKRI_R_ERM', 'ROLE_CKRI_W_ERM'],
        },
        path: 'edit-kri',
        component: CreateKriLuluComponent,
      },
      {
        text: 'Map KRI',
        data: {
          breadcrumb: 'Map KRI',
          expectedRoles: ['ROLE_CKRI_R_ERM', 'ROLE_CKRI_W_ERM'],
        },
        path: 'map-kri',
        component: MapKriLuluComponent,
      },
      {
        text: 'Update KRI Metrics',
        data: {
          breadcrumb: 'Update KRI Metrics',
          expectedRoles: ['ROLE_UKRIM_R_ERM', 'ROLE_UKRIM_W_ERM'],
        },
        path: 'update-kri-metrics-lulu',
        component: UpdateKriMetricsLuluComponent,
      },
      {
        text: 'Map KRI Metrics',
        data: {
          breadcrumb: 'Map KRI Metrics',
          expectedRoles: ['ROLE_UKRIM_R_ERM', 'ROLE_UKRIM_W_ERM'],
        },
        path: 'map-kri-metrics-lulu',
        component: MapKriMetricsLuluComponent,
      },
      {
        text: 'View KRI',
        data: {
          breadcrumb: 'View KRI',
          expectedRoles: ['ROLE_VKRI_R_ERM', 'ROLE_VKRI_W_ERM'],
        },
        path: 'view-kri-grid-lulu',
        component: ViewKriGridLuluComponent,
      },

      {
        text: 'Reports',
        data: {
          breadcrumb: 'KRI Reports',
          expectedRoles: ['ROLE_CKRI_R_ERM', 'ROLE_CKRI_W_ERM'],
        },
        path: 'reports',
        component: KriReportComponent,
      },
      {
        text: 'KRI Reports',
        data: {
          breadcrumb: 'KRI Reports',
          expectedRoles: ['ROLE_CKRI_R_ERM', 'ROLE_CKRI_W_ERM'],
        },
        path: 'kri-report',
        component: KriReportComponent,
      },
      {
        text: 'RCSA Reports',
        data: {
          breadcrumb: 'RCSA Reports',
          expectedRoles: ['ROLE_CKRI_R_ERM', 'ROLE_CKRI_W_ERM'],
        },
        path: 'RCSA-report',
        component: RcsaReportsComponent,
      },

      {
        text: 'Dashboards',
        data: {
          breadcrumb: 'KRI Dashboards',
          expectedRoles: ['ROLE_CKRI_R_ERM', 'ROLE_CKRI_W_ERM'],
        },
        path: 'dashboards',
        component: KriDashboardComponent,
      },
      {
        text: 'KRI Dashboards',
        data: {
          breadcrumb: 'KRI Dashboards',
          expectedRoles: ['ROLE_CKRI_R_ERM', 'ROLE_CKRI_W_ERM'],
        },
        path: 'kri-dashboard',
        component: KriDashboardComponent,
      },

      //  Risk Assessment Control Effectiveness
      {
        text: 'Create Risk Assessment',
        data: {
          breadcrumb: 'Create Risk Assessment',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'create-risk-assessment-control',
        component: CreateRiskAssessmentComponent,
      },
      {
        text: 'Approve Risk Assessment',
        data: {
          breadcrumb: 'Approve Risk Assessment',
          expectedRoles: ['ROLE_ARA_R_ERM', 'ROLE_ARA_W_ERM'],
        },
        path: 'approval-risk-assessment-control-grid',
        component: ApprovalRiskAssessmentGridComponent,
      },
      {
        text: 'Perform Periodic Risk Assessment',
        data: {
          breadcrumb: 'Perform Periodic Risk Assessment',
          expectedRoles: ['ROLE_PPRA_R_ERM', 'ROLE_PPRA_W_ERM'],
        },
        path: 'perform-periodic-risk-assessment-control-grid',
        component: PerformPeriodicRiskAssessmentGridComponent,
      },
      {
        text: 'Control Effectiveness Evaluation',
        data: {
          breadcrumb: 'Control Effectiveness Evaluation',
          expectedRoles: ['ROLE_CEE_R_ERM', 'ROLE_CEE_W_ERM'],
        },
        path: 'control-effectiveness-risk-assessment-grid',
        component: ControlEffectivenessRiskAssessmentGridComponent,
      },
      {
        text: 'Risk Assessment',
        data: {
          breadcrumb: 'Risk Assessment',
          expectedRoles: ['ROLE_CRA_R_ERM', 'ROLE_CRA_W_ERM'],
        },
        path: 'risk-assessment-control',
        component: RiskAssessmentControlDetailsComponent,
      },
      {
        text: 'Risk Register',
        data: {
          breadcrumb: 'Risk Register',
          expectedRoles: ['ROLE_RR_R_ERM', 'ROLE_RR_W_ERM'],
        },
        path: 'risk-register-view',
        component: RiskRegisterViewComponent,
      },

      //  Risk & Control Library
      {
        text: 'Risk Library',
        data: {
          breadcrumb: 'Risk Library',
          expectedRoles: ['ROLE_RLIB_R_ERM', 'ROLE_RLIB_W_ERM'],
        },
        path: 'risk-library-standalone-grid',
        component: RiskLibraryStandaloneGridComponent,
      },
      {
        text: 'Create Risk Library',
        data: {
          breadcrumb: 'Create Risk Library',
          expectedRoles: ['ROLE_RLIB_R_ERM', 'ROLE_RLIB_W_ERM'],
        },
        path: 'create-risk-library-standalone',
        component: RiskLibraryStandaloneComponent,
      },
      {
        text: 'Edit Risk Library',
        data: {
          breadcrumb: 'Edit Risk Library',
          expectedRoles: ['ROLE_RLIB_R_ERM', 'ROLE_RLIB_W_ERM'],
        },
        path: 'edit-risk-library-standalone',
        component: RiskLibraryStandaloneComponent,
      },
      {
        text: 'View Risk Library',
        data: {
          breadcrumb: 'View Risk Library',
          expectedRoles: ['ROLE_RLIB_R_ERM', 'ROLE_RLIB_W_ERM'],
        },
        path: 'view-risk-library-standalone',
        component: RiskLibraryStandaloneComponent,
      },
      {
        text: 'Create Bulk Risk',
        data: {
          breadcrumb: 'Create Bulk Risk',
          expectedRoles: ['ROLE_RLIB_R_ERM', 'ROLE_RLIB_W_ERM'],
        },
        path: 'create-risk-library-standalone-bulk',
        component: RiskLibraryStandaloneBulkComponent,
      },

      {
        text: 'Control Library',
        data: {
          breadcrumb: 'Control Library',
          expectedRoles: ['ROLE_CLIB_R_ERM', 'ROLE_CLIB_W_ERM'],
        },
        path: 'control-library-standalone-grid',
        component: ControlLibraryStandaloneGridComponent,
      },
      {
        text: 'Create Control Library',
        data: {
          breadcrumb: 'Create Control Library',
          expectedRoles: ['ROLE_CLIB_R_ERM', 'ROLE_CLIB_W_ERM'],
        },
        path: 'create-control-library-standalone',
        component: ControlLibraryStandaloneComponent,
      },
      {
        text: 'Edit Control Library',
        data: {
          breadcrumb: 'Edit Control Library',
          expectedRoles: ['ROLE_CLIB_R_ERM', 'ROLE_CLIB_W_ERM'],
        },
        path: 'edit-control-library-standalone',
        component: ControlLibraryStandaloneComponent,
      },
      {
        text: 'View Control Library',
        data: {
          breadcrumb: 'View Control Library',
          expectedRoles: ['ROLE_CLIB_R_ERM', 'ROLE_CLIB_W_ERM'],
        },
        path: 'view-control-library-standalone',
        component: ControlLibraryStandaloneComponent,
      },
      {
        text: 'Create Bulk Control',
        data: {
          breadcrumb: 'Create Bulk Control',
          expectedRoles: ['ROLE_CLIB_R_ERM', 'ROLE_CLIB_W_ERM'],
        },
        path: 'create-control-library-standalone-bulk',
        component: ControlLibraryStandaloneBulkComponent,
      },

      {
        text: 'Inherent Heatmap',
        data: {
          breadcrumb: 'Inherent Heatmap',
          expectedRoles: ['ROLE_DB_R_ERM'],
        },
        path: 'inherent-heatmap-list-admo',
        component: InherantHeatmapListRcsaComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'Residual Heatmap',
        data: { breadcrumb: 'Residual Heatmap', expectedRoles: [] },
        path: 'residual-heatmap-list-admo',
        component: ResidualHeatmapListRcsaComponent,
        canActivate: [AuthGuard],
      },

      {
        text: 'EWRA Risk Category',
        data: { breadcrumb: 'EWRA Risk Category', expectedRoles: [] },
        path: 'EWRA-risk-category',
        component: EwraRiskCategoryComponent,
        canActivate: [AuthGuard],
      },
      {
        text: 'EWRA Risk Sub-Category',
        data: { breadcrumb: 'EWRA Risk Sub-Category', expectedRoles: [] },
        path: 'EWRA-risk-sub-category',
        component: EwraRiskSubCategoryComponent,
        canActivate: [AuthGuard],
      },

      {
        text: 'Create Unique ID',
        data: {
          breadcrumb: 'Create Unique ID',
          expectedRoles: ['ROLE_ERM_UNIQUE_ID_READ'],
        },
        path: 'ctrl-create-unique-id',
        component: CtrlLibUniqueIdCreateComponent,
      },
      {
        text: 'Control Unique ID',
        data: {
          breadcrumb: 'Control Unique ID',
          expectedRoles: ['ROLE_ERM_UNIQUE_ID_READ'],
        },
        path: 'ctrl-unique-id-grid',
        component: CtrlLibUniqueIdGridComponent,
      },
      {
        text: 'View Unique ID',
        data: {
          breadcrumb: 'View Unique ID',
          expectedRoles: ['ROLE_ERM_UNIQUE_ID_READ'],
        },
        path: 'view-ctrl-create-unique-id',
        component: CtrlLibUniqueIdCreateComponent,
      },
      {
        text: 'Edit Unique ID',
        data: {
          breadcrumb: 'Edit Unique ID',
          expectedRoles: ['ROLE_ERM_UNIQUE_ID_READ'],
        },
        path: 'edit-ctrl-create-unique-id',
        component: CtrlLibUniqueIdCreateComponent,
      },

      // Organization Master
      {
        text: 'Organization Master',
        data: {
          breadcrumb: 'Organization Master',
          expectedRoles: ['ADMO_ROLE_ORG_R_ERM'],
        },
        path: 'organization-master-grid',
        component: OrganizationMasterComponent,
      },
      {
        text: 'DG Level',
        data: {
          breadcrumb: 'DG Level',
          expectedRoles: ['ADMO_ROLE_ORG_R_ERM'],
        },
        path: 'dg-level-create',
        component: LevelCreateComponent,
      },
      {
        text: 'DG Office Level',
        data: {
          breadcrumb: 'DG Office Level',
          expectedRoles: ['ADMO_ROLE_ORG_R_ERM'],
        },
        path: 'dg-office-level-create',
        component: LevelCreateComponent,
      },
      {
        text: 'Sector',
        data: {
          breadcrumb: 'Sector Level',
          expectedRoles: ['ADMO_ROLE_ORG_R_ERM'],
        },
        path: 'sector-level-create',
        component: LevelCreateComponent,
      },
      {
        text: 'Section',
        data: {
          breadcrumb: 'Section Level',
          expectedRoles: ['ADMO_ROLE_ORG_R_ERM'],
        },
        path: 'section-level-create',
        component: LevelCreateComponent,
      },
      {
        text: 'Department',
        data: {
          breadcrumb: 'Department Level',
          expectedRoles: ['ADMO_ROLE_ORG_R_ERM'],
        },
        path: 'department-level-create',
        component: LevelCreateComponent,
      },
      {
        text: 'Unit',
        data: {
          breadcrumb: 'Unit Level',
          expectedRoles: ['ADMO_ROLE_ORG_R_ERM'],
        },
        path: 'unit-level-create',
        component: LevelCreateComponent,
      },

      // Organization Mapping
      {
        text: 'Organization Mapping',
        data: {
          breadcrumb: 'Organization Mapping',
          expectedRoles: ['ADMO_ROLE_ORGM_R_ERM'],
        },
        path: 'organization-mapping-grid',
        component: OrganizationMappingComponent,
      },
      {
        text: 'Organization Mapping Create',
        data: {
          breadcrumb: 'Organization Mapping Create',
          expectedRoles: ['ROLEADMO_ROLE_ORGM_R_ERM_CRA_R_ERM'],
        },
        path: 'organization-mapping-create',
        component: OrganizationMappingCreateComponent,
      },
      // Risk Category
      {
        text: 'Risk Type',
        data: {
          breadcrumb: 'Risk Type',
          expectedRoles: ['ADMO_ROLE_RT_R_ERM'],
        },
        path: 'risk-category-master-grid',
        component: RiskCategoryMasterComponent,
      },
      {
        text: 'Risk Type Create',
        data: {
          breadcrumb: 'Risk Type Create',
          expectedRoles: ['ADMO_ROLE_RT_R_ERM'],
        },
        path: 'risk-category-master-create',
        component: RiskCategoryMasterCreateComponent,
      },
      {
        text: 'Risk Type View',
        data: {
          breadcrumb: 'Risk Type View',
          expectedRoles: ['ADMO_ROLE_RT_R_ERM'],
        },
        path: 'risk-category-master-view',
        component: RiskCategoryMasterCreateComponent,
      },
      // Control Type
      {
        text: 'Control Type',
        data: {
          breadcrumb: 'Control Type',
          expectedRoles: ['ADMO_ROLE_CT_R_ERM'],
        },
        path: 'control-type-grid',
        component: ControlTypeComponent,
      },
      {
        text: 'Control Type Create',
        data: {
          breadcrumb: 'Control Type Create',
          expectedRoles: ['ADMO_ROLE_CT_R_ERM'],
        },
        path: 'control-type-create',
        component: ControlTypeCreateComponent,
      },
      {
        text: 'Control Type View',
        data: {
          breadcrumb: 'Control Type View',
          expectedRoles: ['ADMO_ROLE_CT_R_ERM'],
        },
        path: 'control-type-view',
        component: ControlTypeCreateComponent,
      },
      //Threshold Reminder
      {
        text: 'Audit Profile Management',
        data: {
          breadcrumb: 'Audit Profile Management',
          expectedRoles: ['ADMO_ROLE_AP_R_ERM'],
        },
        path: 'audit-profile-grid',
        component: AuditProfileComponent,
      },
      {
        text: 'Create Auditor',
        data: {
          breadcrumb: 'Create Auditor',
          expectedRoles: ['ADMO_ROLE_AP_R_ERM'],
        },
        path: 'audit-profile-create',
        component: AuditProfileCreateComponent,
      },
      {
        text: 'View Auditor',
        data: {
          breadcrumb: 'View Auditor',
          expectedRoles: ['ADMO_ROLE_AP_R_ERM'],
        },
        path: 'audit-profile-view',
        component: AuditProfileCreateComponent,
      },
      {
        text: 'Edit Auditor',
        data: {
          breadcrumb: 'Edit Auditor',
          expectedRoles: ['ADMO_ROLE_AP_R_ERM'],
        },
        path: 'audit-profile-edit',
        component: AuditProfileCreateComponent,
      },

      //  ADMO Risk Ass
      {
        text: 'Create Risk Assessment',
        data: {
          breadcrumb: 'Create Risk Assessment',
          expectedRoles: ['ADMO_ROLE_CRA_R_ERM'],
        },
        path: 'admo-create-risk-assessment',
        component: AdmoCreateRiskAssessmentComponent,
      },
      {
        text: 'Perform Risk Assessment',
        data: {
          breadcrumb: 'Perform Risk Assessment',
          expectedRoles: ['ADMO_ROLE_PRA_R_ERM'],
        },
        path: 'admo-perform-risk-assessment',
        component: AdmoPerformRiskSummaryComponent,
      },
      {
        text: 'Review Risk Assessment',
        data: {
          breadcrumb: 'Review Risk Assessment',
          expectedRoles: ['ADMO_ROLE_RRA_R_ERM'],
        },
        path: 'admo-review-risk-assessment',
        component: AdmoReviewRiskAssessmentSummaryComponent,
      },
      {
        text: 'Approve Risk Assessment',
        data: {
          breadcrumb: 'Approve Risk Assessment',
          expectedRoles: ['ADMO_ROLE_ARA_R_ERM'],
        },
        path: 'admo-approve-risk-assessment',
        component: AdmoApprovalRiskSummaryComponent,
      },
      {
        text: 'Create Action Plan',
        data: {
          breadcrumb: 'Create Action Plan',
          expectedRoles: ['ADMO_ROLE_CAP_R_ERM'],
        },
        path: 'admo-create-action-plan',
        component: AdmoCreateActionPlanGridComponent,
      },
      {
        text: 'Action Plan Tracker',
        data: {
          breadcrumb: 'Action Plan Tracker',
          expectedRoles: ['ADMO_ROLE_APT_R_ERM'],
        },
        path: 'admo-action-plan-tracker',
        component: AdmoCreateActionPlanGridComponent,
      },
      {
        text: 'Summary',
        data: { breadcrumb: 'Summary', expectedRoles: ['ADMO_ROLE_CRA_R_ERM'] },
        path: 'admo-create-risk-summary',
        component: AdmoActivityObjectiveComponent,
      },
      {
        text: 'Summary',
        data: {
          breadcrumb: 'Perform Summary',
          expectedRoles: ['ADMO_ROLE_PRA_R_ERM'],
        },
        path: 'admo-perform-risk-summary',
        component: AdmoPerformRiskDetailsComponent,
      },
      {
        text: 'Summary',
        data: {
          breadcrumb: 'Review Summary',
          expectedRoles: ['ADMO_ROLE_RRA_R_ERM'],
        },
        path: 'admo-review-risk-summary',
        component: AdmoReviewRiskAssessmentDetailsComponent,
      },
      {
        text: 'Summary',
        data: {
          breadcrumb: 'Review Summary',
          expectedRoles: ['ADMO_ROLE_RRA_R_ERM'],
        },
        path: 'admo-residual-review-summary',
        component: AdmoResidualReviewDetailsComponent,
      },
      {
        text: 'Summary',
        data: {
          breadcrumb: 'Approve Summary',
          expectedRoles: ['ADMO_ROLE_ARA_R_ERM'],
        },
        path: 'admo-approve-risk-details',
        component: AdmoApprovalRiskDetailsComponent,
      },
      {
        text: 'Summary',
        data: {
          breadcrumb: 'Action Summary',
          expectedRoles: ['ADMO_ROLE_CAP_R_ERM'],
        },
        path: 'admo-create-action-plan-summary',
        component: AdmoPerformRiskDetailsComponent,
      },
      {
        text: 'Summary',
        data: {
          breadcrumb: 'Action Tracker Summary',
          expectedRoles: ['ADMO_ROLE_CAP_R_ERM'],
        },
        path: 'admo-action-tracker-plan',
        component: AdmoActionTrackerPlansComponent,
      },
      {
        text: 'Summary',
        data: {
          breadcrumb: 'Approve Dashboard',
          expectedRoles: ['ADMO_ROLE_ARA_R_ERM'],
        },
        path: 'admo-approve-risk-dashboard',
        component: AdmoApprovalDashbordComponent,
      },

      {
        text: 'Risk Classification',
        data: {
          breadcrumb: 'Risk Classification',
          expectedRoles: ['ADMO_ROLE_RC_R_ERM'],
        },
        path: 'risk-classification-grid',
        component: RiskClassificationComponent,
      },
      {
        text: 'Risk Classification Create',
        data: {
          breadcrumb: 'Risk Classification Create',
          expectedRoles: ['ADMO_ROLE_RC_R_ERM'],
        },
        path: 'risk-classification-create',
        component: RiskClassificationCreateComponent,
      },
      {
        text: 'Risk Classification View',
        data: {
          breadcrumb: 'Risk Classification View',
          expectedRoles: ['ADMO_ROLE_RC_R_ERM'],
        },
        path: 'risk-classification-view',
        component: RiskClassificationCreateComponent,
      },

      //  Audit
      {
        text: 'Master Audit Plan',
        data: {
          breadcrumb: 'Master Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'master-audit-plan',
        component: MasterAuditPlanComponent,
      },
      {
        text: 'Create Master Audit Plan',
        data: {
          breadcrumb: 'Create Master Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'create-master-audit-plan',
        component: CreateMasterAuditPlanComponent,
      },
      {
        text: 'View Audit Plan',
        data: {
          breadcrumb: 'View Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'view-audit-plan',
        component: CreateMasterAuditPlanComponent,
      },
      {
        text: 'Edit Audit Plan',
        data: {
          breadcrumb: 'Edit Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'edit-audit-plan',
        component: CreateMasterAuditPlanComponent,
      },
      {
        text: 'Create Master Audit Plan',
        data: {
          breadcrumb: 'Create Master Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'map-created-audit-plan',
        component: MapCreatedAuditPlanComponent,
      },
      {
        text: 'Create Master Audit Plan',
        data: {
          breadcrumb: 'Create Master Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'add-detailed-audit-plan',
        component: AddDetailsComponent,
      },
      {
        text: 'Create Master Audit Plan',
        data: {
          breadcrumb: 'Create Master Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'view-detailed-audit-plan',
        component: ViewEditDetailsComponent,
      },
      {
        text: 'Risk-Based Internal Audit',
        data: {
          breadcrumb: 'Risk-Based Internal Audit',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'individual-audit-plan',
        component: IndividualApGridComponent,
      },
      {
        text: 'Create Individual Audit Plan',
        data: {
          breadcrumb: 'Create Individual Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'create-individual-audit',
        component: CreateIndividualApComponent,
      },

      {
        text: 'RCSA Report',
        data: {
          breadcrumb: 'RCSA Report',
          expectedRoles: ['ADMO_REPORTS_TAB'],
        },
        path: 'rcsa-report',
        component: AdmoRcsaReportsComponent,
        canActivate: [AuthGuard],
      },

      {
        text: 'Individual Audit Plan',
        data: {
          breadcrumb: 'Individual Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'iap-list',
        component: IapListComponent,
      },

      {
        text: 'Department Risk Assessment',
        data: {
          breadcrumb: 'Department Risk Assessment',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'department-risk-assessment',
        component: DepartmentRiskAssessmentComponent,
      },
      {
        text: 'Risk Add Info',
        data: {
          breadcrumb: 'Risk Add Info',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'risk-add-info/:assessmentId',
        component: RiskAddInfoComponent,
      },
       {
        text: 'Review Risk Assessment',
        data: {
          breadcrumb: 'Review Risk Assessment',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'review-risk-assessment',
        component: ReviewRiskAssessmentComponent,
      },
      {
        text: 'Review Risk Summary',
        data: {
          breadcrumb: 'Review Risk Summary',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'review-risk-summary/:assessmentId',
        component: ReviewRiskSummaryComponent,
      },
      {
        text: 'Approve Risk Assessment',
        data: {
          breadcrumb: 'Approve Risk Assessment',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'approve-risk-assessment',
        component: ApproveRiskAssessmentComponent,
      },
       {
        text: 'Approve Risk Summary',
        data: {
          breadcrumb: 'Approve Risk Summary',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'approve-risk-summary/:assessmentId',
        component: ApproveRiskSummaryComponent,
      },
      {
        text: 'Audit Plan',
        data: {
          breadcrumb: 'Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'audit-plan',
        component: DepartmentAuditPlanComponent,
      },
      {
        text: 'Create Audit Plan',
        data: {
          breadcrumb: 'Create Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'audit-plan/create-audit-plan',
        component: createAuditPlanComponent,
      },
      {
        text: 'Approve Audit Plan',
        data: {
          breadcrumb: 'Approve Audit Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'approve-audit-plan',
        component: DepartmentApproveAuditPlanComponent,
      },
      {
        text: 'Department Audit Engagement Plan',
        data: {
          breadcrumb: 'Department Audit Engagement Plan',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'department-audit-engagement-plan',
        component: DepartmentAuditEngagementPlanComponent,
      },
       {
        text: 'Engagement Plan Summary',
        data: {
          breadcrumb: 'Engagement Plan Summary',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'engagement-plan-summary/:id',
        component: EngagementPlanSummaryComponent,
      },
      // {
      //  text: 'Department Risk Score',
      //   data: {
      //     breadcrumb: 'Department Risk Score',
      //     expectedRoles: ['ROLE_CRA_R_ERM'],
      //   },
      //   path: 'department-risk-score',
      //   component: DepartmentRiskScoreComponent,
      // },
      {
       text: 'Department Score Card',
        data: {
          breadcrumb: 'Department Score Card',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'department-score-card/:raSno/:riskAssessmentId',
        component: DepartmentScoreCardComponent,
      },
      // audit-reports
      {
        text: 'Add Findings',
        data: { breadcrumb: 'Add Findings', expectedRoles: ['ROLE_CRA_R_ERM'] },
        path: 'add-findings',
        component: AddFindingsComponent,
      },
      {
        text: 'View Findings',
        data: {
          breadcrumb: 'View All Findings',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'view-all-findings',
        component: ViewAllFindingsWithAddComponent,
      },
      {
        text: 'Add Management Comments',
        data: {
          breadcrumb: 'Add Management Comments',
          expectedRoles: ['ROLE_CRA_R_ERM'],
        },
        path: 'add-management-comments',
        component: AddMgmtCommentsComponent,
      },
      {
        text: 'Fill Form',
        data: { breadcrumb: 'Fill Form', expectedRoles: ['ROLE_CRA_R_ERM'] },
        path: 'fill-survey-form',
        component: FillSurveyComponent,
      },
      {
        text: 'RCSA Report',
        data: { breadcrumb: 'RCSA Report', expectedRoles: ['ROLE_DB_R_ERM'] },
        path: 'rcsa-report',
        component: AdmoRcsaReportsComponent,
        canActivate: [AuthGuard],
      },
    ],
  },
  { path: '404', component: NotFoundComponent },
  { path: '**', redirectTo: '/404' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
