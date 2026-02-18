import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Risk,Control } from '../models/library';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RiskLibraryService {

  public baseUrl = environment.riskLibraryUrl;
  public baseUrlControl = environment.controlLibraryUrl;
  public baseUrlUserMgmt = environment.userManagementUrl;
  /**these objects are used to pass data between components**/
  public RiskDetail: Risk;
  public risk: Risk
  public control: Control
  constructor(private http: HttpClient) { }

  public getAllOrganizations(): Observable<any> {
    return this.http.post(`${this.baseUrlUserMgmt}/org/find/all`, null);
  }
  public getAllMaster(): Observable<any> {
    return this.http.post(`${this.baseUrlUserMgmt}/risk/master/dropdown`, null);
  }
  public getAllDepartment(): Observable<any> {
    return this.http.post(`${this.baseUrlUserMgmt}/department/find/all`, null);
  }


  /**get all Risk details**/
  public getAllRisks(): Observable<any> {
    const url: string = `${this.baseUrl}/risklibrary/risk/find/all`;
    return this.http.post(url, null);
  }
  /**create risk details**/
  public createRisk(risk: Risk) {
    const url: string = `${this.baseUrl}/risklibrary/risk/new`;
    return this.http.post(url, risk);
  }
  /**update risk**/
  public updaterisk(risk) {
    const url: string = `${this.baseUrl}/risklibrary/risk/modify`;
    return this.http.put(url, risk);
  }
  /**Delete risk**/
  public deleteRisk(risk) {
    const url: string = `${this.baseUrl}/risklibrary/risk/remove`;
    return this.http.put(url, risk);
  }
  public deleteBatchRisk(risk) {
    const url: string = `${this.baseUrl}/risklibrary/risk/list/remove`;
    return this.http.put(url, risk);
  }
  public getAllDropDownValues(): Observable<any> {
    const url: string = `${this.baseUrl}/risk/getAllDropDownValues`;
    return this.http.get<any>(url);
  }


   /**get all control details**/
   public getAllControls(): Observable<any> {
    const url: string = `${this.baseUrlControl}/controlLibrary/control/find/all`;
    return this.http.post(url, null);
  }

  /**create control details**/

  public createControl(control: Control) {
    const url: string = `${this.baseUrlControl}/controlLibrary/control/new`;
    return this.http.post(url, control);
  }

  /**update control**/
  public updateControl(control) {
    const url: string = `${this.baseUrlControl}/controlLibrary/control/modify`;
    return this.http.put(url, control);
  }

  /**delete control**/
  public deleteControl(control) {
    const url: string = `${this.baseUrlControl}/controlLibrary/control/remove`;
    return this.http.put(url, control);
  }

  /**delete control**/
  public deleteBatchControl(control) {
    const url: string = `${this.baseUrlControl}/controlLibrary/control/remove/list`;
    return this.http.put(url, control);
  }

  public getAllDropDownValuesCtrl(): Observable<any> {
    const url: string = `${this.baseUrlControl}/control/getAllDropDownValues`;
    return this.http.get<any>(url);
  }
}
