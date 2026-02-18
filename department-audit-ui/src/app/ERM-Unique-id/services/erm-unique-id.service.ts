import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ERMuniqueId } from '../model/erm';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ErmUniqueIdService {
  public baseUrl = environment.riskLibraryUrl;
  /**these objects are used to pass data between components**/
  public ERMuniqueId: ERMuniqueId;
  constructor(private http: HttpClient) { }

  /**get all DropDown details**/
  public getAllDropDown(): Observable<any> {
    const url: string = `${this.baseUrl}/risk/getAllDropDownValues`;
    return this.http.get<any>(url);
  }
  public createERMRiskuniqueId(ERMuniqueId: ERMuniqueId): Observable<any> {
    const url: string = `${this.baseUrl}/risk/id/preference/new`;
    return this.http.post(url, ERMuniqueId);
  }
  public modifyERMRiskuniqueId(ERMuniqueId: ERMuniqueId): Observable<any> {
    const url: string = `${this.baseUrl}/risk/id/preference/modify`;
    return this.http.put(url, ERMuniqueId);
  }
  /**get all Audit Plan details**/
  public getAllERMRiskuniqueId(): Observable<any> {
    const url: string = `${this.baseUrl}/risk/id/preference/find/all`;
    return this.http.get<any>(url);
  }
  public DeleteERMRiskuniqueId(ERMuniqueId: ERMuniqueId): Observable<any> {
    const url: string = `${this.baseUrl}/risk/id/preference/remove`;
    return this.http.put(url, ERMuniqueId);
  }
  public CheckERMRiskuniqueId(ERMuniqueId: ERMuniqueId): Observable<any> {
    const url: string = `${this.baseUrl}/risk/id/preference/find/new`;
    return this.http.post(url, ERMuniqueId);
  }
}
