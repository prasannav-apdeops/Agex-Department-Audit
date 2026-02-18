import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KriuniqueId } from '../models/kriUniqueId';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class KriUniqueIdServiceService {
  public baseUrl = environment.riskMonitoringUrl;
  /**these objects are used to pass data between components**/
  public KriuniqueId: KriuniqueId;

  constructor(private http: HttpClient) { }
  /**get all DropDown details**/
  public getAllDropDown(): Observable<any> {
    const url: string = `${this.baseUrl}/kri/dropdownvalues`;
    return this.http.get<any>(url);
  }
  public createKriuniqueId(KriuniqueId: KriuniqueId): Observable<any> {
    const url: string = `${this.baseUrl}/kri/id/preference/new`;
    return this.http.post(url, KriuniqueId);
  }
  public modifyKriuniqueId(KriuniqueId: KriuniqueId): Observable<any> {
    const url: string = `${this.baseUrl}/kri/id/preference/modify`;
    return this.http.put(url, KriuniqueId);
  }
  /**get all Audit Plan details**/
  public getAllKriuniqueId(): Observable<any> {
    const url: string = `${this.baseUrl}/kri/id/preference/find/all`;
    return this.http.get<any>(url);
  }
  public DeleteKriuniqueId(KriuniqueId: KriuniqueId): Observable<any> {
    const url: string = `${this.baseUrl}/kri/id/preference/remove`;
    return this.http.put(url, KriuniqueId);
  }
  public CheckKriuniqueId(KriuniqueId: KriuniqueId): Observable<any> {
    const url: string = `${this.baseUrl}/kri/id/preference/find/new`;
    return this.http.post(url, KriuniqueId);
  }
}
