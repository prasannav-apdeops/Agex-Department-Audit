import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Kri } from '../models/risk-monitoring';
import { environment } from '../../../environments/environment';
import { ViewKri } from '../models/risk-monitoring';

@Injectable({
  providedIn: 'root'
})
export class RiskMonitorService {
  public baseUrl = environment.riskMonitoringUrl;
  public baseUrlforUserManagement = environment.userManagementUrl;
  public baseUrl2 = environment.caUrl;
  public complianceUrl = environment.complianceUrl;
  /**these objects are used to pass data between components**/

  public kri: Kri
  constructor(private http: HttpClient) { }

  /**get all Risk details**/
  public getAllKri(): Observable<any> {
    const url: string = `${this.baseUrl}/kri/find/all`;
    return this.http.post(url, null);
  }

  public getAllKriwithbusinessline(): Observable<any> {
    const url: string = `${this.baseUrl}/kri/find/all/withbusinessline`;
    return this.http.post(url, null);
  }

  /**create risk details**/

  public createKri(kri: Kri) {
    const url: string = `${this.baseUrl}/kri/new`;
    return this.http.post(url, kri);
  }

  /**update risk**/
  public updateKri(kri) {
    const url: string = `${this.baseUrl}/kri/modify`;
    return this.http.put(url, kri);
  }

  /**delete KRI**/
  public deleteKri(kri) {
    const url: string = `${this.baseUrl}/kri/remove`;
    return this.http.put(url, kri);
  }

  public deleteBatchKri(kri) {
    const url: string = `${this.baseUrl}/kri/remove/list`;
    return this.http.put(url, kri);
  }

  /**get all dropdown values**/
  public getAllDropDownValues(): Observable<any> {
    const url: string = `${this.baseUrl}/kri/dropdownvalues`;
    return this.http.get<any>(url);
  }
  /**get all Mapped KRi values**/
  public getAllMappedKRI(): Observable<any> {
    const url: string = `${this.baseUrl}/kri/dashboard/find/all/metrics`;
    return this.http.get<any>(url);
  }
  /**get all Mapped KRi between dates values**/
  public getMappedKRIBetweenDates(fromDate, toDate): Observable<any> {
    const url: string = `${this.baseUrl}/kri/dashboard/find/all/metrics/${fromDate}/${toDate}`;
    return this.http.get<any>(url);
  }

  public getPolicyCount(): Observable<any> {
    const url: string = `${this.baseUrl2}/policy/dashboard/count/policy`;
    return this.http.get<any>(url);
  }

  public countryDropdown(): Observable<any> {
    return this.http.post(`${this.baseUrlforUserManagement}/country/dropdown`, null);
  }
  public getAllDropdown(): Observable<any> {
    return this.http.get<any>(`${this.complianceUrl}/asset/dropdownvalues`);
  }

  /**inactive Organization**/
  public inactiveKRI(obj) {
    return this.http.put(`${this.baseUrl}/kri/inactive`, obj);
  }

  /**active Organization**/
  public activeKRI(obj) {
    return this.http.put(`${this.baseUrl}/kri/active`, obj);
  }
  public getAllKRIDetails(): Observable<any> {
    const url: string = `${this.baseUrl}/kri/find/details`;
    return this.http.post<any>(url, null);
  }

  public getMappedKRIDetails(fromDate, toDate, financeYear, financePeriod, department, riskOwner): Observable<any> {
    const url: string = `${this.baseUrl}/kri/dashboard/find/all/metricsdetails/${fromDate}/${toDate}/${financeYear}/${financePeriod}/${department}/${riskOwner}`;
    return this.http.get<any>(url);
  }
  public getKRIReportDetails(actionForm: ViewKri): Observable<any> {
    const url: string = `${this.baseUrl}/kri/dashboard/find/all/reportdetails`;
    return this.http.post(url, actionForm);
  }

  public getKRIRepGenerationpdf(actionForm: ViewKri): Observable<any> {
    const url: string = `${this.baseUrl}/kri/dashboard/kriReportPdf`;
    console.log(url)
    // return this.http.get(url, { responseType: "blob" });
    return this.http.post(url, actionForm, { responseType: "blob" });
  }
  public postMethodBlov(actionForm: ViewKri): Observable<any> {
    const url: string = `${this.baseUrl}/kri/dashboard/kriDetailedXLReport`;

    return this.http.post(url, actionForm, { responseType: "blob" });
  }

  public getAllMaster(): Observable<any> {
    return this.http.post(`${this.baseUrl}/risk/master/dropdown`, null);
  }

}

