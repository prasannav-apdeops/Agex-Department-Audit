import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserGroup } from '../models/user-group';
import { User,UserManagement } from '../models/user';
import { environment } from '../../../environments/environment';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class UserGroupService {

  public baseUrl = environment.userManagementUrl;
  public baseMaster = environment.masterManagementURL;

  /**these objects are used to pass data between components**/
  public group: UserGroup;
  public user: User;
  public userManagement: UserManagement;

  constructor(private http: HttpClient, private translate: TranslateService) { }

  /**get all group details**/
  public getAllgroups(): Observable<any> {
    const url: string = `${this.baseUrl}/groups/group`;
    return this.http.get<any>(url);
  }

  /**get all Organization details**/
  public getOrganizationList(): Observable<any> {
    const url: string = `${this.baseUrl}/org/dropdown`;
    return this.http.post(url, null);
  }

  /**get all Organization details**/
  public getOrganizationDepartment(obj): Observable<any> {
    const url: string = `${this.baseUrl}/org/subs/departments/dropdown`;
    return this.http.post(url, obj);
  }

  /** get all menu items**/
  public getAllMenuItems() {
    const url: string = `${this.baseUrl}/menus/menu`;
    return this.http.get<any>(url);
  }

  /**save group**/
  public createGroup(group): Observable<any> {
    const url: string = `${this.baseUrl}/groups/group`;
    return this.http.post(url, group);
  }

  /**update group**/
  public updateGroup(group) {
    const url: string = `${this.baseUrl}/groups/group`;
    return this.http.put(url, group);
  }

  /**remove group**/
  public removeGroup(groupId): Observable<any> {
    const url: string = `${this.baseUrl}/groups/group/${groupId}`;
    return this.http.delete(url);
  }

  /**create user**/
  public createUser(user: User) {
    const url: string = `${this.baseUrl}/users/user`;
    return this.http.post(url, user);
  }

  /**get all user details**/
  public getAllUsers(): Observable<any> {
    const url: string = `${this.baseUrl}/users/user/view`;
    //const url: string = `${this.baseUrl}/users/user`;
    return this.http.get<any>(url);
  }
  public getEditedValues(id): Observable<any> {
    const url: string = `${this.baseUrl}/users/user/${id}`;
    return this.http.get<any>(url);
  }

  public getUserViewValues(id): Observable<any> {
    const url: string = `${this.baseUrl}/users/user/${id}`;
    return this.http.get<any>(url);
  }

  /**get all Subsidiary details by id**/
  public getSubsidiaryById(orgId): Observable<any> {
    const url: string = `${this.baseUrl}/org/subs/find/org/${orgId}`;
    return this.http.post(url, null);
  }

  /**update user**/
  public updateUser(user): Observable<any> {
    const url: string = `${this.baseUrl}/users/user`;
    return this.http.put(url, user);
  }

  /**get employee grade list**/
  public getEemployeeGradeList(): Observable<any> {
    return this.http.get(`${this.baseUrl}/config/user/grades`);
  }

  public OTPmail():Observable<any>{
    return this.http.post(`${this.baseUrl}/mail/otp`,{});
  }
  public validateOTPmail(pathUrl):Observable<any>{
    let url=this.baseUrl+pathUrl
    return this.http.post(url,{});
  }
  public getViewedValues(id):Observable<any>{
    const url:string=`${this.baseUrl}/users/user/${id}/view`;  
    return this.http.get<any>(url);   
  }
  checkGroupName(val):Observable<any>{
    return this.http.get(`${this.baseUrl}/groups/group/${val}/exists`);
  }
  withTag():Observable<any>{
    return this.http.get(`${this.baseUrl}/menus/menunified/withtag`);
  }

  getAllOrganizations():Observable<any>{
    return this.http.post(`${this.baseUrl}/org/find/all`, null);
  }

  public getAllDepartment(): Observable<any> {
    return this.http.post(`${this.baseUrl}/department/find/all`, null);
  }

  public getLangVal(langKey): any {
    return this.translate.instant(langKey);
  }

  public auitableEntityGetAll():Observable<any>{
    return this.http.get(`${this.baseMaster}/mdm/om/find/all/entity`);
  }
  
  public auitableEntityID(entityID):Observable<any>{
    return this.http.get(`${this.baseUrl}/groups/group/auditable/${entityID}`);
  }

  public groupDetailsActivate(groupID,remarksJson):Observable<any>{
    return this.http.put(`${this.baseUrl}/groups/group/${groupID}/activate`,remarksJson);
  }
  public groupDetailDeactivate(groupID,remarksJson):Observable<any>{
    return this.http.put(`${this.baseUrl}/groups/group/${groupID}/deactivate`,remarksJson);
  }

  public userDetailDeactivate(userID,remarksJson):Observable<any>{
    return this.http.put(`${this.baseUrl}/users/user/${userID}/deactivate`,remarksJson);
  }

  public userDetailActivate(userID,remarksJson):Observable<any>{
    return this.http.put(`${this.baseUrl}/users/user/${userID}/activate`,remarksJson);
  }

  public userHistoryList(userId):Observable<any>{
    return this.http.get(`${this.baseUrl}/users/user/${userId}/history`);
  }

  public groupHistoryList(userId):Observable<any>{
    return this.http.get(`${this.baseUrl}/groups/group/${userId}/history`);
  }

}