import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { RiskDetail, ControlType, OrganizationMapping, AuditorProfile,RishClassification } from '../models/master';
import { environment } from '../../../environments/environment';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { KendoLoaderService } from 'src/app/services/kendo-loader.service';
import { finalize, map } from 'rxjs/operators';


@Injectable({
  providedIn: 'root'
})
export class MasterManagementService {
  public navigateLinks = new BehaviorSubject('');
  public levelHitoryDetails = new BehaviorSubject({});
  public baseUrl = environment.masterManagementURL;
  public ThreshholdUrl = environment.thresholdUrl;
  // public AuditUrl = environment.auditMgtUrl;
  public AuditUrl = environment.auditUrl;

  /**these objects are used to pass data between components**/
  public RiskDetail: RiskDetail;
  public ControlType: ControlType;
  public OrganizationMapping: OrganizationMapping;
  public AuditorProfile: AuditorProfile;
   public RiskClassification: RishClassification;


  constructor(private http: HttpClient, private translate: TranslateService, private loadingService: KendoLoaderService) { }



  public getLangVal(langKey): any {
    return this.translate.instant(langKey);
  }

  // DG Level All API
  // mdm/dglevel/find/all
  public getAllDGLevel(): Observable<any> {
    return this.http.post(`${this.baseUrl}/mdm/dglevel/find/all`, null);
  }
  public getHistoryDGLevel(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/mdm/dglevel/history/${id}`);
  }
  public dgLevelCreate(dgLevelJson: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/mdm/dglevel/new`, dgLevelJson);
  }
  public dgLevelActive(dgLevelJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/mdm/dglevel/active`, dgLevelJson);
  }
  public dgLevelInactivee(dgLevelJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/mdm/dglevel/inactive`, dgLevelJson);
  }
  // DG Office Level All API
  public getAllDGOfficeLevel(): Observable<any> {
    return this.http.post(`${this.baseUrl}/mdm/dgofficelevel/find/all`, null);
  }
  public getHistoryDGOfficeLevel(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/mdm/dgofficelevel/history/${id}`);
  }
  public dgOfficeLevelCreate(dgOfficeLevelJson: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/mdm/dgofficelevel/new`, dgOfficeLevelJson);
  }
  public dgOfficeLevelActive(dgOfficeLevelJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/mdm/dgofficelevel/active`, dgOfficeLevelJson);
  }
  public dgOfficeLevelInactivee(dgOfficeLevelJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/mdm/dgofficelevel/inactive`, dgOfficeLevelJson);
  }

  //Section Level All API
  public getAllSectionLevel(): Observable<any> {
    return this.http.post(`${this.baseUrl}/mdm/sectionlevel/find/all`, null);
  }
  public sectionLevelCreate(sectionLevel: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/mdm/sectionlevel/new`, sectionLevel);
  }
  public getHistorySectionLevel(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/mdm/sectionlevel/history/${id}`);
  }
  public sectionLevellActive(sectionLevelJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/mdm/sectionlevel/active`, sectionLevelJson);
  }
  public sectionLevelInactivee(sectionLevelJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/mdm/sectionlevel/inactive`, sectionLevelJson);
  }

  //Sector Level All API
  public getAllSectorLevel(): Observable<any> {
    return this.http.post(`${this.baseUrl}/mdm/sectorlevel/find/all`, null);
  }
  public sectorLevelCreate(sectorLevel: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/mdm/sectorlevel/new`, sectorLevel);
  }
  public getHistorySectorLevel(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/mdm/sectorlevel/history/${id}`);
  }
  public sectorLevelInactive(sectorJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/mdm/sectorlevel/inactive`, sectorJson);
  }
  public sectorLevelActive(sectorJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/mdm/sectorlevel/active`, sectorJson);
  }

  //Department Level All API
  public getAllDepartmentLevel(): Observable<any> {
    return this.http.post(`${this.baseUrl}/mdm/deplevel/find/all`, null);
  }
  public departmentLevelCreate(departmentLevel: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/mdm/deplevel/new`, departmentLevel);
  }
  public getHistoryDepartmentLevel(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/mdm/deplevel/history/${id}`);
  }
  public departmentLevelActive(sectorJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/mdm/deplevel/active`, sectorJson);
  } public departmentLevelInactive(sectorJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/mdm/deplevel/inactive`, sectorJson);
  }

  //Unit Level All API
  public getAllUnitLevel(): Observable<any> {
    return this.http.post(`${this.baseUrl}/mdm/unitlevel/find/all`, null);
  }
  public getHistoryUnitLevel(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/mdm/unitlevel/history/${id}`);
  }
  public unitLevelCreate(unitLevel: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/mdm/unitlevel/new`, unitLevel);
  }

  public unitLevelInactive(unitLevelJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/mdm/unitlevel/inactive`, unitLevelJson);
  }
  public unitLevelActive(unitLevelJson: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/mdm/unitlevel/active`, unitLevelJson);
  }

  /**get all Risk details**/
  public getAllRisks(): Observable<any> {
    const url: string = `${this.baseUrl}/mdm/risk/find/all`;
    return this.http.post(url, null);
  }
  /**create risk details**/
  public createRisk(RiskDetail: RiskDetail) {
    const url: string = `${this.baseUrl}/mdm/risk/new`;
    return this.http.post(url, RiskDetail);
  }

  /**activate risk**/
  public activateRisk(ActivateorDeactivate) {
    const url: string = `${this.baseUrl}/mdm/risk/activate`;
    return this.http.put(url, ActivateorDeactivate);
  }
  /**inactivate risk**/
  public inactivateRisk(ActivateorDeactivate) {
    const url: string = `${this.baseUrl}/mdm/risk/deactivate`;
    return this.http.put(url, ActivateorDeactivate);
  }
  //  /**get all Risk History by ID**/
  public getAllRisksHistoryByID(id: any): Observable<any> {
    const url: string = `${this.baseUrl}/mdm/risk/history/${id}`;
    return this.http.get(url);
  }


  /**get all controlType **/
  public getAllcontrolType(): Observable<any> {
    const url: string = `${this.baseUrl}/mdm/control/find/all`;
    return this.http.post(url, null);
  }
  /**create controlType **/
  public createcontrolType(ControlType: ControlType) {
    const url: string = `${this.baseUrl}/mdm/control/new`;
    return this.http.post(url, ControlType);
  }

  /**activate controlType**/
  public activatecontrolType(obj) {
    const url: string = `${this.baseUrl}/mdm/control/activate`;
    return this.http.put(url, obj);
  }
  /**inactivate controlType**/
  public inactivatecontrolType(obj) {
    const url: string = `${this.baseUrl}/mdm/control/deactivate`;
    return this.http.put(url, obj);
  }
  //  /**get all controlType History by ID**/

  public getAllcontrolTypeHistory(id: any): Observable<any> {
    const url: string = `${this.baseUrl}/mdm/control/history/${id}`;
    return this.http.get(url);
  }

  //  /**get all DropDown by ID**/

  public getAllDropDown(): Observable<any> {
    const url: string = `${this.baseUrl}/mdm/om/dropdownvalues`;
    return this.http.get(url);
  }
  /**get all Organization Mapping **/
  public getAllOrgMapping(): Observable<any> {
    const url: string = `${this.baseUrl}/mdm/om/find/all`;
    return this.http.get(url);
  }
  /**create Organization Mapping **/
  public createOrgMapping(OrganizationMapping: OrganizationMapping) {
    const url: string = `${this.baseUrl}/mdm/om/new`;
    return this.http.post(url, OrganizationMapping);
  }

  /**activate Organization Mapping**/
  public activateOrgMapping(obj) {
    const url: string = `${this.baseUrl}/mdm/om/active`;
    return this.http.put(url, obj);
  }
  /**inactivate Organization Mapping**/
  public inactivateOrgMapping(obj) {
    const url: string = `${this.baseUrl}/mdm/om/inactive`;
    return this.http.put(url, obj);
  }
  //  /**get all Organization Mapping History by ID**/

  public getAllOrgMappingHistory(id: any): Observable<any> {
    const url: string = `${this.baseUrl}/mdm/om/history/${id}`;
    return this.http.get(url);
  }

  // get all events
  public getAllThresholdEvents(): Observable<any> {
    this.loadingService.show();
    const url: string = `${this.ThreshholdUrl}/api/audit/get/all/events`;
    return this.http.get<any>(url).pipe(
      map((response) => {
        return response;
      }),
      finalize(() => this.loadingService.hide())
    );
  }

  public saveThresholdEvent(data): Observable<any> {
    this.loadingService.show();
    const url: string = `${this.ThreshholdUrl}/api/audit/save/threshold/event`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      }),
      finalize(() => this.loadingService.hide())
    );
  }

  /**get all auditorProfile **/
  public getAllauditorProfile(): Observable<any> {
    const url: string = `${this.AuditUrl}/api/audit/profile/auditors`;
    return this.http.get(url);
  }
  /**create auditorProfile **/
  public createAuditorProfile(AuditorProfile: AuditorProfile) {
    const url: string = `${this.AuditUrl}/api/audit/profile/auditors/auditor`;
    return this.http.post(url, AuditorProfile);
  }
  /**activate auditorProfile**/
  public activateAuditProfile(obj, id) {
    const url: string = `${this.AuditUrl}/api/audit/profile/auditors/auditor/${id}/activate`;
    return this.http.put(url, obj);
  }
  /**inactivate auditorProfile**/
  public inactivateAuditProfile(obj, id) {
    const url: string = `${this.AuditUrl}/api/audit/profile/auditors/auditor/${id}/deactivate`;
    return this.http.put(url, obj);
  }
  public updateAuditorProfile(AuditorProfile: AuditorProfile, id): Observable<any> {
    return this.http.put(`${this.AuditUrl}/api/audit/profile/auditors/auditor/${id}`, AuditorProfile);
  }

  /**get all controlType **/
  public getAllRiskClassification(): Observable<any> {
    const url: string = `${this.baseUrl}/mdm/risk/classification/find/all`;
    return this.http.post(url, null);
  }
  /**create controlType **/
  public createRiskClassification(riskClassification: RishClassification) {
    const url: string = `${this.baseUrl}/mdm/risk/classification/new`;
    return this.http.post(url, riskClassification);
  }

  /**activate controlType**/
  public activateRiskClassification(obj) {
    //const url: string = `${this.baseUrl}/mdm/risk/classification/activate/${id}`;
    const url: string = `${this.baseUrl}/mdm/risk/classification/activate`;
    return this.http.put(url, obj);
  }
  /**inactivate controlType**/
  public inactivatRiskClassification(obj) {
    //const url: string = `${this.baseUrl}/mdm/risk/classification/deactivate/${id}`;
    const url: string = `${this.baseUrl}/mdm/risk/classification/deactivate`;
    return this.http.put(url, obj);
  }
  //  /**get all controlType History by ID**/

  public getAllRiskClassificationHistory(id: any): Observable<any> {
    const url: string = `${this.baseUrl}/mdm/risk/classification/activate/${id}`;
    return this.http.get(url);
  }


}

