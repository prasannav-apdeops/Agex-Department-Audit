import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CtrluniqueId } from '../model/ctrl';
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class CtrlLibUniqueIdService {

  public baseUrl = environment.controlLibraryUrl;
  /**these objects are used to pass data between components**/
  public CtrluniqueId: CtrluniqueId;

  constructor(private http: HttpClient) { }
  /**get all DropDown details**/
  public getAllDropDown(): Observable<any> {
    const url: string = `${this.baseUrl}/control/getAllDropDownValues`;
    return this.http.get<any>(url);
  }
  public createCtrluniqueId(CtrluniqueId: CtrluniqueId): Observable<any> {
    const url: string = `${this.baseUrl}/control/id/preference/new`;
    return this.http.post(url, CtrluniqueId);
  }
  public modifyCtrluniqueId(CtrluniqueId: CtrluniqueId): Observable<any> {
    const url: string = `${this.baseUrl}/control/id/preference/modify`;
    return this.http.put(url, CtrluniqueId);
  }
  /**get all Audit Plan details**/
  public getAllCtrluniqueId(): Observable<any> {
    const url: string = `${this.baseUrl}/control/id/preference/find/all`;
    return this.http.get<any>(url);
  }
  public DeleteCtrluniqueId(CtrluniqueId: CtrluniqueId): Observable<any> {
    const url: string = `${this.baseUrl}/control/id/preference/remove`;
    return this.http.put(url, CtrluniqueId);
  }
  public CheckCtrluniqueId(CtrluniqueId: CtrluniqueId): Observable<any> {
    const url: string = `${this.baseUrl}/control/id/preference/find/new`;
    return this.http.post(url, CtrluniqueId);
  }
}
