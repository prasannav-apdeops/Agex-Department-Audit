import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Organization, Department, FinacialYearMaster, FinacialPeriodMaster, RiskOwnerMaster, RiskCategoryMaster } from '../model/organization';

@Injectable({
  providedIn: 'root'
})
export class MasterService {
  public baseUrl = environment.userManagementUrl;
  // for preprod
  public baseUrlEWRA = environment.userManagementUrl;
  public dashboardEWRA = environment.assetRegister;
  // for DEV
  // public baseUrlEWRA = environment.userManagementUrlEWRA;
  // public dashboardEWRA = environment.dashboardEWRA;
  public assetRegister = environment.assetRegister;
  public organization: Organization;
  public department: Department;
  public finacialYearMaster: FinacialYearMaster;
  public finacialPeriodMaster: FinacialPeriodMaster;
  public riskOwnerMaster: RiskOwnerMaster;
  public riskCategoryMaster: RiskCategoryMaster;
  public thresholdReminder: any;
  /* public localBaseUrl="http://localhost:8080"; */

  public localBaseUrl = environment.notifications;

  constructor(private http: HttpClient, private translate: TranslateService) { }



  public getAllOrganizations(): Observable<any> {
    return this.http.post(`${this.baseUrl}/org/find/all`, null);
  }
  /**save Organization**/
  public createOrganization(organization): Observable<any> {
    return this.http.post(`${this.baseUrl}/org/new`, organization);
  }

  /**update Organization**/
  public updateOrganization(organization) {
    return this.http.put(`${this.baseUrl}/org/modify`, organization);
  }

  /**delete Organization**/
  public deleteOrganization(organization) {
    return this.http.put(`${this.baseUrl}/org/remove`, organization);
  }

  /**inactive Organization**/
  public inactiveOrganization(organization) {
    return this.http.put(`${this.baseUrl}/org/inactive`, organization);
  }

  /**active Organization**/
  public activeOrganization(organization) {
    return this.http.put(`${this.baseUrl}/org/active`, organization);
  }


  public countryDropdown() {
    return this.http.post(`${this.baseUrl}/country/dropdown`, null);
  }

  /*************************************** Department Master API***************************************/

  /**get all Department details**/
  public getAllDepartment(): Observable<any> {
    return this.http.post(`${this.baseUrl}/department/find/all`, null);
  }

  /**save Department**/
  public createDepartment(department): Observable<any> {
    return this.http.post(`${this.baseUrl}/department/new`, department);
  }

  /**update Department**/
  public updateDepartment(department) {
    return this.http.put(`${this.baseUrl}/department/modify`, department);
  }

  /**delete Department**/
  public deleteDepartment(department) {
    return this.http.put(`${this.baseUrl}/department/remove`, department);
  }
  /**inactive Department**/
  public inactiveDepartment(department) {
    return this.http.put(`${this.baseUrl}/department/inactive`, department);
  }
  /**active Department**/
  public activeDepartment(department) {
    return this.http.put(`${this.baseUrl}/department/active`, department);
  }

  /*************************************** Finacial Year Master API***************************************/
  /*getAllFinacialYear*/
  public getAllFinacialYear(): Observable<any> {
    return this.http.post(`${this.baseUrl}/financial/year/find/all`, null);
  }
  public createFinancialYear(finacalYearJson: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/financial/year/new`, finacalYearJson);
  }

  /**update FinancialYear**/
  public updateFinancialYear(finacalYearJson) {
    return this.http.put(`${this.baseUrl}/financial/year/modify`, finacalYearJson);
  }

  public inactiveFinancialYear(financialJson: any) {
    return this.http.put(`${this.baseUrl}/financial/year/inactive`, financialJson);
  }
  public activeFinancialYear(financialJson: any) {
    return this.http.put(`${this.baseUrl}/financial/year/active`, financialJson);
  }

  /*************************************** Finacial Period Master API***************************************/
  /*getAllFinacialPeriod*/
  public getAllFinacialPeriod(): Observable<any> {
    return this.http.post(`${this.baseUrl}/financial/period/find/all`, null);
  }
  /**update FinacialPeriod**/
  public updateFinacialPeriod(finacalPeriodJson) {
    return this.http.put(`${this.baseUrl}/financial/period/modify`, finacalPeriodJson);
  }
  public inactiveFinacialPeriod(financialJson: any) {
    return this.http.put(`${this.baseUrl}/financial/period/inactive`, financialJson);
  }
  public createFinancialPeriod(finacalPeriodJson: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/financial/period/new`, finacalPeriodJson);
  }
  public activeFinacialPeriod(financialJson: any) {
    return this.http.put(`${this.baseUrl}/financial/period/active`, financialJson);
  }


  /* Risk owner Master*/
  public getAllRiskOwnerMaster(): Observable<any> {
    return this.http.post(`${this.baseUrl}/risk/owner/find/all`, null);
  }

  public createRiskOwner(finacalPeriodJson: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/risk/owner/new`, finacalPeriodJson);
  }

  public updateRiskOwner(finacalPeriodJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/risk/owner/modify`, finacalPeriodJson);
  }

  public inactiveRiskOwner(riskOwnerJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/risk/owner/inactive`, riskOwnerJson);
  }
  public activeRiskOwner(riskOwnerJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/risk/owner/active`, riskOwnerJson);
  }

  /* Risk Category*/

  public createRiskCategory(riskCategoryJson: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/riskCategory/new`, riskCategoryJson);
  }

  public getAllCategorySubCategory(): Observable<any> {
    return this.http.post(`${this.baseUrl}/riskCategory/find/all`, null);
  }

  public modifyRiskCategory(riskCategoryJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/riskCategory/modify`, riskCategoryJson);
  }


  public inactiveRiskCategory(riskCategoryJson: any) {
    return this.http.put(`${this.baseUrl}/riskCategory/inactive`, riskCategoryJson);
  }
  public activeRiskCategory(riskCategoryJson: any) {
    return this.http.put(`${this.baseUrl}/riskCategory/active`, riskCategoryJson);
  }

  public getAllThreSholdReminder() {
    return this.http.get(`${this.localBaseUrl}/api/notifications/threshold/find/all/notifications`)
  }

  public deleteThreSholdReminder(eventName) {
    return this.http.delete(`${this.localBaseUrl}/api/notifications/threshold/${eventName}`)
  }

  public createThreSholdReminder(payload) {
    return this.http.post(`${this.localBaseUrl}/api/notifications/threshold`, payload)
  }

  public updateThreSholdReminder(eventName, payload) {
    return this.http.put(`${this.localBaseUrl}/api/notifications/threshold/${eventName}`, payload)
  }

  public getSpecficThreSholdReminder(eventName) {
    return this.http.get(`${this.localBaseUrl}/api/notifications/threshold/${eventName}`)
  }

  public getSpecficThreSholdReminderActiveStatus(eventName, status) {
    return this.http.get(`${this.localBaseUrl}/api/notifications/threshold/toogleActive/${eventName}/${status}`)
  }

  public getAllSubCategoryWeightage(): Observable<any> {
    return this.http.get(`${this.baseUrlEWRA}/riskCategory/subCategory/weightage`);
  }

  public subCategoryWeightageSave(riskCategory: any): Observable<any> {
    return this.http.post(`${this.baseUrlEWRA}/riskCategory/subCategory/weightage/save`, riskCategory);
  }


  public getAllCategoryWeightage(): Observable<any> {
    return this.http.get(`${this.baseUrlEWRA}/riskCategory/weightage`);
  }

  public categoryWeightageSave(riskCategory: any): Observable<any> {
    return this.http.post(`${this.baseUrlEWRA}/riskCategory/weightage/save`, riskCategory);
  }

  public categoryDetails(categoryDetails: any): Observable<any> {
    return this.http.post(`${this.dashboardEWRA}/ewra/dashboard/category/details`, categoryDetails);
  }

  public subCategoryDetails(categoryDetails: any): Observable<any> {
    return this.http.post(`${this.dashboardEWRA}/ewra/dashboard/subCategory/details`, categoryDetails);
  }

  public EWRACategoryPDF(searchDetails:any): Observable<any> {
    return this.http.post(`${this.dashboardEWRA}/ewra/dashboard/category/pdf`,searchDetails, { responseType: "blob" });
  }

  public EWRACategoryExcel(searchDetails:any): Observable<any> {
    return this.http.post(`${this.dashboardEWRA}/ewra/dashboard/category/excel`,searchDetails, { responseType: "blob" });
  }
  


  public EWRASubCategoryPDF(searchDetails:any): Observable<any> {
    return this.http.post(`${this.dashboardEWRA}/ewra/dashboard/subCategory/pdf`,searchDetails, { responseType: "blob" });
  }

  public EWRASubCategoryExcel(searchDetails:any): Observable<any> {
    return this.http.post(`${this.dashboardEWRA}/ewra/dashboard/subCategory/excel`, searchDetails,{ responseType: "blob" });
  }
}
