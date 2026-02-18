
import { NgModule } from '@angular/core';
import { AppRoutingModule } from './app-routing.module';
import { ReactiveFormsModule } from '@angular/forms';
import { AppComponent } from './app.component';
import { HeaderComponent } from './header/header.component';
import { AuthGaurdService } from './services/auth-gaurd.service';
import { UserDetailsComponent } from './user-management/user-details/user-details.component';
import { UserCreationComponent } from './user-management/user-creation/user-creation.component';
import { LdapConfigurationComponent } from './user-management/ldap-configuration/ldap-configuration.component';
import { BulkUserCreationComponent } from './user-management/bulk-user-creation/bulk-user-creation.component';
import { AuthInterceptorService } from './services/auth-interceptor.service';
import { LoginComponent } from './login/login.component';
import { BreadcrumbComponent } from './breadcrumb/breadcrumb.component';
import { SideNavbarComponent } from './side-navbar/side-navbar.component';
import { MainPageComponent } from './main-page/main-page.component';
import { GroupDetailsComponent } from './user-management/group-details/group-details.component';
import { GroupCreationComponent } from './user-management/group-creation/group-creation.component';
import { KriLuluModule } from '../app/kri-lulu/kri-lulu.module';
import { EwsCommonModule } from './ews-common/ews-common.module';

import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { DashboardComponent } from './dashboard/dashboard/dashboard.component';
import { ChartsComponent } from './dashboard/chart/chart.component';
import { NgxChartsModule } from '@swimlane/ngx-charts';

import { NgIdleKeepaliveModule } from '@ng-idle/keepalive';
import { ListViewModule } from '@progress/kendo-angular-listview';
import { IndicatorsModule } from '@progress/kendo-angular-indicators';
import { PDFExportModule } from '@progress/kendo-angular-pdf-export';
import 'hammerjs';
import { NotFoundComponent } from './not-found/not-found.component';
import { ErmUniqueIdGridComponent } from './ERM-Unique-id/erm-unique-id-grid/erm-unique-id-grid.component';
import { ErmUniqueIdCreateComponent } from './ERM-Unique-id/erm-unique-id-create/erm-unique-id-create.component';
import { KriUniqueIdGridComponent } from './kri-unique-id/kri-unique-id-grid/kri-unique-id-grid.component';
import { KriUniqueIdCreateComponent } from './kri-unique-id/kri-unique-id-create/kri-unique-id-create.component';
import { ErmUniqueDashboardComponent } from './erm-unique-dashboard/erm-unique-dashboard.component';

import { CreateOrganizationComponent } from './user-management/create-organization/create-organization.component';
import { UserDetailsCreationComponent } from './user-management/user-details-creation/user-details-creation.component';
import { DepartmentMappingComponent } from './user-management/department-mapping/department-mapping.component';
import { CreateOrganizationGridComponent } from './user-management/create-organization-grid/create-organization-grid.component';
import { UserDetailsGridComponent } from './user-management/user-details-grid/user-details-grid.component';
import { DepartmentMappingGridComponent } from './user-management/department-mapping-grid/department-mapping-grid.component';
import { DepartmentMasterGridComponent } from './user-management/department-master-grid/department-master-grid.component';
import { DepartmentMasterComponent } from './user-management/department-master/department-master.component';
import { WorkflowMappingGridComponent } from './user-management/workflow-mapping-grid/workflow-mapping-grid.component';
import { WorkflowMappingComponent } from './user-management/workflow-mapping/workflow-mapping.component';
import { SubsidiryDepartmentComponent } from './user-management/workflow-mapping/subsidiry-department/subsidiry-department.component';
import { GridTranslationService } from './services/grid-translation.service';
import { MessageService } from '@progress/kendo-angular-l10n';
import { LocationMasterGridComponent } from './user-management/location-master-grid/location-master-grid.component';
import { LocationMasterComponent } from './user-management/location-master/location-master.component';
import { CountryMasterComponent } from './user-management/country-master/country-master.component';
import { CountryMasterGridComponent } from './user-management/country-master-grid/country-master-grid.component';
import { RemainderMappingComponent } from './user-management/remainder-mapping/remainder-mapping.component';
import { RemainderPolicyManagementComponent } from './user-management/remainder-policy-management/remainder-policy-management.component';
import { RemainderITRiskManagementComponent } from './user-management/remainder-itrisk-management/remainder-itrisk-management.component';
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
import { CreateRiskAssessmentComponent } from './risk-assessment-control-effectiveness/create-risk-assessment/create-risk-assessment.component';
import { ApprovalRiskAssessmentGridComponent } from './risk-assessment-control-effectiveness/approval-risk-assessment-grid/approval-risk-assessment-grid.component';
import { PerformPeriodicRiskAssessmentGridComponent } from './risk-assessment-control-effectiveness/perform-periodic-risk-assessment-grid/perform-periodic-risk-assessment-grid.component';
import { ControlEffectivenessRiskAssessmentGridComponent } from './risk-assessment-control-effectiveness/control-effectiveness-risk-assessment-grid/control-effectiveness-risk-assessment-grid.component';
import { RiskAssessmentControlDetailsComponent } from './risk-assessment-control-effectiveness/risk-assessment-control-details/risk-assessment-control-details.component';
import { RiskQuantificationComponent } from './risk-assessment-control-effectiveness/risk-quantification/risk-quantification.component';
import { RiskContainmentStatusComponent } from './risk-assessment-control-effectiveness/risk-containment-status/risk-containment-status.component';
import { RiskAnalysisAndClassificationComponent } from './risk-assessment-control-effectiveness/risk-analysis-and-classification/risk-analysis-and-classification.component';
import { JsonTranslateModule } from '../app/common/json-translate/json-translate.module'
import { ViewGroupComponent } from './user-management/view-group/view-group.component';
import { EditGroupComponent } from './user-management/edit-group/edit-group.component';
import { KriDashboardComponent } from './dashboard/kri-dashboard/kri-dashboard.component';
import { RcsaReportsComponent } from './risk-assessment-control-effectiveness/rcsa-reports/rcsa-reports.component';
import { ViewRiskQuantificationComponent } from './risk-assessment-control-effectiveness/risk-control-effectiness-history/view-risk-quantification/view-risk-quantification.component';
import { ViewRiskAnalysisClassificationComponent } from './risk-assessment-control-effectiveness/risk-control-effectiness-history/view-risk-analysis-classification/view-risk-analysis-classification.component';
import { ViewRiskContainmentStatusComponent } from './risk-assessment-control-effectiveness/risk-control-effectiness-history/view-risk-containment-status/view-risk-containment-status.component';
import { RiskRegisterViewComponent } from './risk-assessment-control-effectiveness/risk-register-view/risk-register-view.component';
import { RiskLibraryStandaloneComponent } from './library/risk-library-standalone/risk-library-standalone.component';
import { ControlLibraryStandaloneComponent } from './library/control-library-standalone/control-library-standalone.component';
import { ControlLibraryStandaloneBulkComponent } from './library/control-library-standalone-bulk/control-library-standalone-bulk.component';
import { RiskLibraryStandaloneBulkComponent } from './library/risk-library-standalone-bulk/risk-library-standalone-bulk.component';
import { RiskLibraryStandaloneGridComponent } from './library/risk-library-standalone-grid/risk-library-standalone-grid.component';
import { ControlLibraryStandaloneGridComponent } from './library/control-library-standalone-grid/control-library-standalone-grid.component';
import { RiskControlEffectinessHistoryComponent } from './risk-assessment-control-effectiveness/risk-control-effectiness-history/risk-control-effectiness-history.component';
import { LoadingComponent } from './loading/loading.component';
import { InherantHeatmapListRcsaComponent } from './dashboard/inherant-heatmap-list-rcsa/inherant-heatmap-list-rcsa.component';
import { ResidualHeatmapListRcsaComponent } from './dashboard/residual-heatmap-list-rcsa/residual-heatmap-list-rcsa.component';
import { CategoryWeightageComponent } from './master/category-weightage/category-weightage.component';
import { SubCategoryWeightageComponent } from './master/sub-category-weightage/sub-category-weightage.component';
import { RiskSubCategoryComponent } from './ewra/risk-sub-category/risk-sub-category.component';
import { EwraRiskCategoryComponent } from './EWRA-Dashboard/ewra-risk-category/ewra-risk-category.component';
import { EwraRiskSubCategoryComponent } from './EWRA-Dashboard/ewra-risk-sub-category/ewra-risk-sub-category.component';
import { CtrlLibUniqueIdCreateComponent } from './control-lib-unique-id/ctrl-lib-unique-id-create/ctrl-lib-unique-id-create.component';
import { CtrlLibUniqueIdGridComponent } from './control-lib-unique-id/ctrl-lib-unique-id-grid/ctrl-lib-unique-id-grid.component';
import { OrganizationMasterComponent } from './master-management/organization-master/organization-master.component';
import { DGLevelGridComponent } from './master-management/organization-master/dglevel-grid/dglevel-grid.component';
import { DGOfficeLevelGridComponent } from './master-management/organization-master/dgoffice-level-grid/dgoffice-level-grid.component';
import { SectorLevelGridComponent } from './master-management/organization-master/sector-level-grid/sector-level-grid.component';
import { DepartmentLevelGridComponent } from './master-management/organization-master/department-level-grid/department-level-grid.component';
import { SectionLevelGridComponent } from './master-management/organization-master/section-level-grid/section-level-grid.component';
import { UnitLevelGridComponent } from './master-management/organization-master/unit-level-grid/unit-level-grid.component';
import { LevelCreateComponent } from './master-management/organization-master/level-create/level-create.component';
import { OrganizationMappingComponent } from './master-management/organization-mapping/organization-mapping.component';
import { ControlTypeComponent } from './master-management/control-type/control-type.component';
import { RiskCategoryMasterComponent } from './master-management/risk-category-master/risk-category-master.component';
import { OrganizationMappingCreateComponent } from './master-management/organization-mapping-create/organization-mapping-create.component';
import { RiskCategoryMasterCreateComponent } from './master-management/risk-category-master-create/risk-category-master-create.component';
import { ControlTypeCreateComponent } from './master-management/control-type-create/control-type-create.component';
import { LevelHistoryComponent } from './master-management/organization-master/level-history/level-history.component';
import { AdmoCreateRiskAssessmentComponent } from './admo-rcsa/admo-create-risk-assessment/admo-create-risk-assessment.component';
import { AdmoSummaryComponent } from './admo-rcsa/admo-summary/admo-summary.component';
import { AdmoActivityObjectiveComponent } from './admo-rcsa/admo-activity-objective/admo-activity-objective.component';
import { AdmoActivityComponent } from './admo-rcsa/admo-activity/admo-activity.component';
import { AdmoObjectiveComponent } from './admo-rcsa/admo-objective/admo-objective.component';

import { AuditManagementModule } from './audit-management/audit-management.module';
import { QuillModule } from 'ngx-quill';
import 'quill-emoji/dist/quill-emoji.js'; // Registers the module globally
import Quill from 'quill';

(window as any).Quill = Quill;
import { AdmoPerformRiskSummaryComponent } from './admo-rcsa/admo-perform-risk-summary/admo-perform-risk-summary.component';
import { AdmoPerformRiskDetailsComponent } from './admo-rcsa/admo-perform-risk-details/admo-perform-risk-details.component';
import { AdmoRiskDetailsComponent } from './admo-rcsa/admo-risk-details/admo-risk-details.component';
import { AdmoInherentRiskComponent } from './admo-rcsa/admo-inherent-risk/admo-inherent-risk.component';
import { AdmoResidualRiskComponent } from './admo-rcsa/admo-residual-risk/admo-residual-risk.component';
import { AdmoInherentRiskFormComponent } from './admo-rcsa/admo-inherent-risk-form/admo-inherent-risk-form.component';
import { AdmoReviewRiskAssessmentSummaryComponent } from './admo-rcsa/admo-review-risk-assessment-summary/admo-review-risk-assessment-summary.component';
import { AdmoReviewRiskAssessmentDetailsComponent } from './admo-rcsa/admo-review-risk-assessment-details/admo-review-risk-assessment-details.component';
import { AdmoIAManagerReviewComponent } from './admo-rcsa/admo-iamanager-review/admo-iamanager-review.component';
import { AdmoResidualIAManagerBusinessReviewComponent } from './admo-rcsa/admo-residual-iamanager-business-review/admo-residual-iamanager-business-review.component';
import { AdmoResidualReviewDetailsComponent } from './admo-rcsa/admo-residual-review-details/admo-residual-review-details.component';
import { AdmoApprovalRiskSummaryComponent } from './admo-rcsa/admo-approval-risk-summary/admo-approval-risk-summary.component';
import { AdmoApprovalRiskDetailsComponent } from './admo-rcsa/admo-approval-risk-details/admo-approval-risk-details.component';
import { AdmoCreateActionPlanGridComponent } from './admo-rcsa/admo-create-action-plan-grid/admo-create-action-plan-grid.component';
import { AdmoCreateActionPlanDetailsComponent } from './admo-rcsa/admo-create-action-plan-details/admo-create-action-plan-details.component';
import { AdmoActionTrackerPlansComponent } from './admo-rcsa/admo-action-tracker-plans/admo-action-tracker-plans.component';
import { AdmoApprovalDashbordComponent } from './admo-rcsa/admo-approval-dashbord/admo-approval-dashbord.component';
import { AdmoRiskDetailsSummaryComponent } from './admo-rcsa/admo-risk-details-summary/admo-risk-details-summary.component';
import { AuditProfileComponent } from './master-management/audit-profile/audit-profile.component';
import { AuditProfileCreateComponent } from './master-management/audit-profile-create/audit-profile-create.component';
import { RiskClassificationComponent } from './master-management/risk-classification/risk-classification.component';
import { RiskClassificationCreateComponent } from './master-management/risk-classification-create/risk-classification-create.component';
import { WorkFlowLogDetailsComponent } from './admo-rcsa/work-flow-log-details/work-flow-log-details.component';
import { AdmoMapRiskFormComponent } from './admo-rcsa/admo-map-risk-form/admo-map-risk-form.component';
import { AdmoRcsaReportsComponent } from './admo-rcsa/admo-rcsa-reports/admo-rcsa-reports.component';
//import { KendoLoaderComponent } from './common/kendo-loader/kendo-loader.component';

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    SideNavbarComponent,
    MainPageComponent,
    GroupDetailsComponent,
    GroupCreationComponent,
    LoginComponent,
    BreadcrumbComponent,
    UserDetailsComponent,
    UserCreationComponent,
    LdapConfigurationComponent,
    BulkUserCreationComponent,
    ResetPasswordComponent,
    ForgotPasswordComponent,
    DashboardComponent,
    ChartsComponent,
    NotFoundComponent,
    ErmUniqueIdGridComponent,
    ErmUniqueIdCreateComponent,
    KriUniqueIdGridComponent,
    KriUniqueIdCreateComponent,
    ErmUniqueDashboardComponent,
    CreateOrganizationComponent,
    UserDetailsCreationComponent,
    DepartmentMappingComponent,
    CreateOrganizationGridComponent,
    UserDetailsGridComponent,
    DepartmentMappingGridComponent,
    DepartmentMasterGridComponent,
    DepartmentMasterComponent,
    WorkflowMappingGridComponent,
    WorkflowMappingComponent,
    SubsidiryDepartmentComponent,
    LocationMasterGridComponent,
    LocationMasterComponent,
    CountryMasterComponent,
    CountryMasterGridComponent,
    RemainderMappingComponent,
    RemainderPolicyManagementComponent,
    RemainderITRiskManagementComponent,
    AlertNotificationComponent,
    FinancialYearGridComponent,
    FinancialPeriodGridComponent,
    RiskCategoryComponent,
    RiskOwnerComponent,
    OrganizationGridComponent,
    DepartmentGridComponent,
    CreateEditOrganizationComponent,
    DepartmentCreateComponent,
    FinancialYearCreateComponent,
    FinancialPeriodCreateComponent,
    RiskOwnerCreateComponent,
    RiskCategoryCreateComponent,
    CreateRiskAssessmentComponent,
    ApprovalRiskAssessmentGridComponent,
    PerformPeriodicRiskAssessmentGridComponent,
    ControlEffectivenessRiskAssessmentGridComponent,
    RiskAssessmentControlDetailsComponent,
    RiskQuantificationComponent,
    RiskContainmentStatusComponent,
    RiskAnalysisAndClassificationComponent,
    ViewGroupComponent,
    EditGroupComponent,
    KriDashboardComponent,
    RcsaReportsComponent,
    RiskControlEffectinessHistoryComponent,
    ViewRiskQuantificationComponent,
    ViewRiskAnalysisClassificationComponent,
    ViewRiskContainmentStatusComponent,
    RiskRegisterViewComponent,
    RiskLibraryStandaloneComponent,
    ControlLibraryStandaloneComponent,
    ControlLibraryStandaloneBulkComponent,
    RiskLibraryStandaloneBulkComponent,
    RiskLibraryStandaloneGridComponent,
    ControlLibraryStandaloneGridComponent,
    LoadingComponent,
    InherantHeatmapListRcsaComponent,
    ResidualHeatmapListRcsaComponent,
    CategoryWeightageComponent,
    SubCategoryWeightageComponent,
    RiskSubCategoryComponent,
    EwraRiskCategoryComponent,
    EwraRiskSubCategoryComponent,
    CtrlLibUniqueIdCreateComponent,
    CtrlLibUniqueIdGridComponent,
    OrganizationMasterComponent,
    DGLevelGridComponent,
    DGOfficeLevelGridComponent,
    SectorLevelGridComponent,
    DepartmentLevelGridComponent,
    SectionLevelGridComponent,
    UnitLevelGridComponent,
    LevelCreateComponent,
    OrganizationMappingComponent,
    ControlTypeComponent,
    RiskCategoryMasterComponent,
    OrganizationMappingCreateComponent,
    RiskCategoryMasterCreateComponent,
    ControlTypeCreateComponent,
    LevelHistoryComponent,
    AdmoCreateRiskAssessmentComponent,
    AdmoSummaryComponent,
    AdmoActivityObjectiveComponent,
    AdmoActivityComponent,
    AdmoObjectiveComponent,

    AdmoPerformRiskSummaryComponent,
    AdmoPerformRiskDetailsComponent,
    AdmoRiskDetailsComponent,
    AdmoInherentRiskComponent,
    AdmoResidualRiskComponent,
    AdmoInherentRiskFormComponent,
    AdmoReviewRiskAssessmentSummaryComponent,
    AdmoReviewRiskAssessmentDetailsComponent,
    AdmoIAManagerReviewComponent,
    AdmoResidualIAManagerBusinessReviewComponent,
    AdmoResidualReviewDetailsComponent,
    AdmoApprovalRiskSummaryComponent,
    AdmoApprovalRiskDetailsComponent,
    AdmoCreateActionPlanGridComponent,
    AdmoCreateActionPlanDetailsComponent,
    AdmoActionTrackerPlansComponent,
    AdmoApprovalDashbordComponent,
    AdmoRiskDetailsSummaryComponent,
    AuditProfileComponent,
    AuditProfileCreateComponent,
    RiskClassificationComponent,
    RiskClassificationCreateComponent,
    WorkFlowLogDetailsComponent,
    AdmoMapRiskFormComponent,
    AdmoRcsaReportsComponent,
    RiskCategoryMasterComponent,
    OrganizationMappingCreateComponent,
    RiskCategoryMasterCreateComponent,
    ControlTypeCreateComponent,
    LevelHistoryComponent,
    AdmoCreateRiskAssessmentComponent,
    AdmoSummaryComponent,
    AdmoActivityObjectiveComponent,
    AdmoActivityComponent,
    AdmoObjectiveComponent,
    //KendoLoaderComponent,
  ],
  imports: [
    AppRoutingModule,
    EwsCommonModule,
    NgxChartsModule,
    BrowserAnimationsModule,
    KriLuluModule,
    AuditManagementModule,
    NgIdleKeepaliveModule.forRoot(),
    ListViewModule,
    IndicatorsModule,
    PDFExportModule,
    ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),
    JsonTranslateModule,
    QuillModule.forRoot(),
  ],
  providers: [{ provide: HTTP_INTERCEPTORS, useClass: AuthInterceptorService, multi: true },
    AuthGaurdService,
  { provide: LocationStrategy, useClass: HashLocationStrategy }, MessageService,
  { provide: MessageService, useClass: GridTranslationService }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
