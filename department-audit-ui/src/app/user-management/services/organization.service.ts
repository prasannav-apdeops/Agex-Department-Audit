import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Organization, Department, Subsidiary, DepartmentMapping, FindObj, WorkflowMapping, LocationMaster, CountryMaster } from '../models/Organization';
import { environment } from '../../../environments/environment';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class OrganizationService {

  public baseUrl = environment.userManagementUrl;
  public baseUrlforUsers = environment.userManagementUrl;
  public assetRegister = environment.assetRegister;
  
  /**these objects are used to pass data between components**/
  public organization: Organization;
  public department: Department;
  public location: LocationMaster;
  public departmentMapping: DepartmentMapping;
  public subsidiary: Subsidiary;
  public workflowMapping: WorkflowMapping;
  public findObj: FindObj;
  public country: CountryMaster;
  public policyBaseUrl = environment.caUrl;

  constructor(private http: HttpClient,private translate: TranslateService) { }

  /**get all Users details**/
  public getAllUsers(): Observable<any> {
    const url: string = `${this.baseUrlforUsers}/users/user/view`;
    return this.http.get<any>(url);
  }

  /***************************************Organization API***************************************/

  /**get all Organization details**/
  public getAllOrganizations(): Observable<any> {
    const url: string = `${this.baseUrl}/org/find/all`;
    return this.http.post(url, null);
  }

  /**save Organization**/
  public createOrganization(organization): Observable<any> {
    const url: string = `${this.baseUrl}/org/new`;
    return this.http.post(url, organization);
  }

  /**update Organization**/
  public updateOrganization(organization) {
    const url: string = `${this.baseUrl}/org/modify`;
    return this.http.put(url, organization);
  }

  /**delete Organization**/
  public deleteOrganization(organization) {
    const url: string = `${this.baseUrl}/org/remove`;
    return this.http.put(url, organization);
  }

  /**delete Organization**/
  public inactiveOrganization(organization) {
    const url: string = `${this.baseUrl}/org/inactive`;
    return this.http.put(url, organization);
  }

  /***************************************Subsidiary API***************************************/

  /**save Subsidiary**/
  public createSubsidiary(subsidiary): Observable<any> {
    const url: string = `${this.baseUrl}/org/subs/new`;
    return this.http.post(url, subsidiary);
  }
  /**save Subsidiary as list**/
  public createSubsidiarylist(subsidiary): Observable<any> {
    const url: string = `${this.baseUrl}/org/subs/new/list`;
    return this.http.post(url, subsidiary);
  }

  /**update Subsidiary**/
  public updateSubsidiary(subsidiary) {
    const url: string = `${this.baseUrl}/org/subs/modify`;
    return this.http.put(url, subsidiary);
  }

  /**delete Subsidiary**/
  public deleteSubsidiary(subsidiary) {
    const url: string = `${this.baseUrl}/org/subs/remove`;
    return this.http.put(url, subsidiary);
  }

  /**get all Subsidiary details by id**/
  public getSubsidiaryById(orgId): Observable<any> {
    const url: string = `${this.baseUrl}/org/subs/find/org/${orgId}`;
    return this.http.post(url, null);
  }

  /*************************************** Department Master API***************************************/

  /**get all Department details**/
  public getAllDepartment(): Observable<any> {
    const url: string = `${this.baseUrl}/department/find/all`;
    return this.http.post(url, null);
  }

  /**save Department**/
  public createDepartment(department): Observable<any> {
    const url: string = `${this.baseUrl}/department/new`;
    return this.http.post(url, department);
  }

  /**update Department**/
  public updateDepartment(department) {
    const url: string = `${this.baseUrl}/department/modify`;
    return this.http.put(url, department);
  }


  /**delete Department**/
  public deleteDepartment(department) {
    const url: string = `${this.baseUrl}/department/remove`;
    return this.http.put(url, department);
  }
  /**inactive Department**/
  public inactiveDepartment(department) {
    const url: string = `${this.baseUrl}/department/inactive`;
    return this.http.put(url, department);
  }

  /*************************************** Department Mapping API***************************************/

  /**get all Organization details**/
  public getOrgDeptMapping(findObj): Observable<any> {
    const url: string = `${this.baseUrl}/org/subs/departments/find/all`;
    return this.http.post(url, findObj);
  }
  /**get all Department details**/
  public getAllDepartmentDropDown(): Observable<any> {
    const url: string = `${this.baseUrl}/department/dropdown`;
    return this.http.post(url, null);
  }
  /**save Department**/
  public createDepartmentMapping(departmentMapping): Observable<any> {
    const url: string = `${this.baseUrl}/org/subs/departments/new/list`;
    return this.http.post(url, departmentMapping);
  }
  /**delete Organization Department**/
  public deleteOrganizationDepartment(organization) {
    const url: string = `${this.baseUrl}/org/subs/departments/remove`;
    return this.http.put(url, organization);
  }
  /**inactive Organization Department**/
  public inactiveOrganizationDepartment(organization) {
    const url: string = `${this.baseUrl}/org/subs/departments/inactive`;
    return this.http.put(url, organization);
  }

  /*************************************** USER Mapping API***************************************/
  /**save User**/
  public createOrgUserMapping(workflowMapping): Observable<any> {
    const url: string = `${this.baseUrl}/org/departments/workflow/new`;
    return this.http.post(url, workflowMapping);
  }
  /**Update User**/
  public updateOrgUserMapping(workflowMapping): Observable<any> {
    const url: string = `${this.baseUrl}/org/departments/workflow/modify`;
    return this.http.put(url, workflowMapping);
  }
  /**get all mapped User details**/
  public getOrgUserMapping(findObj): Observable<any> {
    const url: string = `${this.baseUrl}/org/departments/workflow/find/all`;
    return this.http.post(url, findObj);
  }

  /**delete Organization Department**/
  public deleteOrganizationUser(obj) {
    const url: string = `${this.baseUrl}/org/departments/workflow/remove`;
    return this.http.put(url, obj);
  }

  public getAllLocation(): Observable<any> {
    return this.http.post(`${this.baseUrl}/country/location/find/all`, null);
  }

  public createLocationMaster(location: any): Observable<any> {
    const url: string = `${this.baseUrl}/country/location/new`;
    return this.http.post(url, location);
  }
  public updateLocation(locationUpdate: any) {
    const url: string = `${this.baseUrl}/country/location/modify`;
    return this.http.put(url, locationUpdate);
  }

  public deleteLocation(deleteValue: any) {
    const url: string = `${this.baseUrl}/country/location/inactive`;
    return this.http.put(url, deleteValue);
  }

  /*************************************** Country Master API***************************************/

  /**get all Country details**/
  public getAllCountry(): Observable<any> {
    const url: string = `${this.baseUrl}/country/find/all`;
    return this.http.post(url, null);
  }
    /**get all Country details**/
    public getAllFilterdCountry(): Observable<any> {
      const url: string = `${this.baseUrl}/country/dropdown`;
      return this.http.post(url, null);
    }

  /**save Country**/
  public createCountry(country): Observable<any> {
    const url: string = `${this.baseUrl}/country/new`;
    return this.http.post(url, country);
  }

  /**update Country**/
  public updateCountry(country) {
    const url: string = `${this.baseUrl}/country/modify`;
    return this.http.put(url, country);
  }
  // /**delete Country**/
  // public deleteCountry(country) {
  //   const url: string = `${this.baseUrl}/department/remove`;
  //   return this.http.put(url, country);
  // }
  /**inactive Country**/
  public inactiveCountry(country) {
    const url: string = `${this.baseUrl}/country/inactive`;
    return this.http.put(url, country);
  }

  public dueDate(json:any): Observable<any> {
    return this.http.post(`${this.policyBaseUrl}/scheduler/duedate`, json);
  }

  public overDueDate(json:any): Observable<any> {
    return this.http.post(`${this.policyBaseUrl}/scheduler/overdue`, json);
  }

  
  public alterNotification(): Observable<any> {
    return this.http.get(`${this.assetRegister}/itrisk/notification/find/all`);
  }

  public alterNotificationID(id:any): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/notification/find/${id}`,null);
  }

  public alertNotificationRemove(id:any): Observable<any> {
    return this.http.put(`${this.assetRegister}/itrisk/notification/remove/list`,id);
  }

  public alertNotificationRead(id:any): Observable<any> {
    return this.http.put(`${this.assetRegister}/itrisk/notification/update/readMail`,id);
  }

  public alertNotificationImportant(id:any): Observable<any> {
    return this.http.put(`${this.assetRegister}/itrisk/notification/update/priorityMail`,id);
  }

  public alterNotificationPolicy(): Observable<any> {
    return this.http.get(`${this.policyBaseUrl}/email/inbox`);
  }
  public alterNotificationPolicyDelete(deleteJson:any): Observable<any> {
    return this.http.put(`${this.policyBaseUrl}/email/remove/list`, deleteJson);
  }
  public templateViewPolicy(id:any): Observable<any> {
    return this.http.get  (`${this.policyBaseUrl}/email/${id}/html`);
  }
  public alertNotificationReadPolicy(json:any): Observable<any> {
    return this.http.put(`${this.policyBaseUrl}/email/update/readMail`,json);
  }
  public importantNotificationPolicy(json:any): Observable<any> {
    return this.http.put(`${this.policyBaseUrl}/email/update/prioritymail`,json);
  }

  public overDueDateITRisk(json:any): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/notificationReminder/createReminderOverDueDays`,json);
  }

  public dueDateITRisk(json:any): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/notificationReminder/createReminderDays`,json);
  }


  public getLangVal(langKey): any {
    return this.translate.instant(langKey);
  }
}
