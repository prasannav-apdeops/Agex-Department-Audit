import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MetricsUpdate } from '../models/metrics-update';
import { environment } from '../../../environments/environment';
import { MetricsUpdateActions } from '../models/metrics-update-actions';

@Injectable({
  providedIn: 'root'
})
export class UpdateMetricsService {
  public baseUrl = environment.riskMonitoringUrl;
  public metricsUpdate: MetricsUpdate;
  public userManagementUrl = environment.userManagementUrl;

  constructor(private http: HttpClient) { }

  /**get all dropdown values**/
  public getAllDropDownValues(): Observable<any> {
    const url: string = `${this.baseUrl}/krimetricsupdate/dropdownvalues`;
    return this.http.get<any>(url);
  }
  /**get all dropdown values**/
  public getFrequencyType(KriId): Observable<any> {
    const url: string = `${this.baseUrl}/kri/otherdetail/kri/frequency/${KriId}`;
    return this.http.get<any>(url);
  }
  /**get**/
  public getmetricsUpdateByKri(KriId): Observable<any> {
    const url: string = `${this.baseUrl}/kri/metricsupdate/kri/${KriId}`;
    return this.http.get<any>(url);
  }


  public createMetrics(metricsUpdate: MetricsUpdate) {
    const url: string = `${this.baseUrl}/kri/metricsupdate/new`;
    return this.http.post(url, metricsUpdate);
  }
  public updateMetrics(metricsUpdate: MetricsUpdate) {
    const url: string = `${this.baseUrl}/kri/metricsupdate/modify`;
    return this.http.put(url, metricsUpdate);
  }
  public getAllDropDownValuesForViewGridKRI(): Observable<any> {
    const url: string = `${this.userManagementUrl}/risk/master/dropdown`;
    return this.http.post<any>(url,null);
  }

  public getFreqPeriod(freq) {
    const url: string = `${this.baseUrl}/kri/dashboard/find/period/${freq}`;
    return this.http.get<any>(url);
  }

  public getDeptDropDownValuesForViewGridKRI(): Observable<any> {
    const url: string = `${this.userManagementUrl}/department/find/all`;
    return this.http.post(url, null);
  }
  
  
  public getActioNData(KriId): Observable<any> {
    const url: string = `${this.baseUrl}/kri/dashboard/metricsactions/${KriId}`;
    return this.http.get<any>(url);
  }

  public createKRIActions(actionForm: MetricsUpdateActions) {
    const url: string = `${this.baseUrl}/kri/metricsupdateactions/new`;
    return this.http.post(url, actionForm);
  }

  public getActiveKri(): Observable<any> {
    const url: string = `${this.baseUrl}/getActiveKRI`;
    return this.http.get<any>(url);
  }
  
  public getDownloadAttachments(docId): Observable<any> {
    const url: string = `${this.baseUrl}/kri/dashboard/doc/${docId}`;
    return this.http.get<any>(url);
  }

  public updateKRIActions(actionUpdate: MetricsUpdateActions) {
    const url: string = `${this.baseUrl}/kri/actionUpdate/modify`;
    return this.http.put(url, actionUpdate);
  }
}
