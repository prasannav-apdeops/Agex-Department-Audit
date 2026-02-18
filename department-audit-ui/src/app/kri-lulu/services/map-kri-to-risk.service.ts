import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MapKriToRiskService {
  public baseUrl = environment.riskRegisterUrl;
  public getUrl = environment.riskLibraryUrl;
  public controlUrl = environment.controlLibraryUrl;
  public riskMonitoringUrl = environment.riskMonitoringUrl;
  public baseUrlforManagement = environment.userManagementUrl;
  constructor(private http: HttpClient) { }

  /**get all Risk details**/
  public getCompleteRisk(): Observable<any> {
    const url: string = `${this.baseUrl}/register/risks/ActiveRiskIds/All`;
    return this.http.post(url, null);
  }
  /**get export Risk details**/
  public getMappedRisk(activeRiskIdsList): Observable<any> {
    const url: string = `${this.getUrl}/risklibrary/risk/riskregisterlist`;
    return this.http.post(url, activeRiskIdsList);
  }

  public getCompleteControl(riskRegId, riskId) {
    const url: string = `${this.baseUrl}/${riskRegId}/risk/${riskId}/controls/getActiveIds`;
    return this.http.get<any>(url);
  }
  public getMappedControl(controlIdList): Observable<any> {
    const url: string = `${this.controlUrl}/controlLibrary/krimap/activelist`;
    return this.http.post(url, controlIdList);
  }
  public saveMapRisk(mappingDetails) {
    const url: string = `${this.riskMonitoringUrl}/kriregistry/riskmap/new`;
    return this.http.post(url, mappingDetails);
  }
  public UpdateMapRisk(mappingDetails, KriId) {
    const url: string = `${this.riskMonitoringUrl}/kriregistry/riskmap/modify/${KriId}`;
    return this.http.put(url, mappingDetails);
  }
  public getRiskMappingByKri(KriId: any) {
    const url: string = `${this.riskMonitoringUrl}/kriregistry/riskmap/kri/${KriId}`;
    return this.http.get<any>(url);
  }
  public getAllDepartment(): Observable<any> {
    const url: string = `${this.baseUrlforManagement}/department/find/all`;
    return this.http.post(url, null);
  }
}
