import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuditReportService {
  public baseUrl = environment.rcmurl;
  public fwUrl=environment.fwUrl;
  public surveyUrl=environment.fwUrl;
  public umUrl = environment.userManagementUrl;

  public dataItem: any;
  public isFromViewAll: any;
  public current_tab_status: any;
  public reportTabIndex: any;
  public iapSrNo: any;
  public surveyInfo: any;

  constructor(private http: HttpClient, private translate: TranslateService) { }

  public getAllTabStatus(individualAuditPlanSrno): Observable<any> {
    const url: string = `${this.fwUrl}/api/rcm/finding/reporting-flow/?individualAuditPlanId=${individualAuditPlanSrno}`;
    return this.http.get<any>(url);
  }
  
  // <!---- Findings ----->

  public getFindings(individualAuditPlanSrno): Observable<any> {
    const url: string = `${this.fwUrl}/api/rcm/finding/approved-risks/?individualAuditPlanId=${individualAuditPlanSrno}`;
    return this.http.get<any>(url);
  }

  public getObservationById(findingsId): Observable<any> {
    console.log("findingsId: "+findingsId);
    const url: string = `${this.fwUrl}/api/rcm/finding/approved-observation/${findingsId}`;
    return this.http.get<any>(url);
  }

  public saveFindingByObs(data){
    let url=`${this.fwUrl}/api/rcm/finding/save`
    return this.http.post(url,data)
  } 
  
  public updateFindingByObs(data){
    let url=`${this.fwUrl}/api/rcm/finding/save`
    return this.http.post(url,data)
  }

  public viewFindingByObs(observationId){
    let url=`${this.fwUrl}/api/rcm/finding/observation/${observationId}`
    return this.http.get<any>(url);
  }  

  public submitReview(url,data):Observable<any>{
    let curl=`${this.fwUrl}/${url}`
    return this.http.post(curl,data);
  }

  public approverCall(url,payload):Observable<any>{
    let curl:string=`${this.fwUrl}/${url}`
    return this.http.post(curl,payload)
  }

  public approverCallPUT(url,payload):Observable<any>{
    let curl:string=`${this.fwUrl}/${url}`
    return this.http.put(curl,payload)
  }

  public getListOfFindings(findingsId): Observable<any> {
    const url: string = `${this.fwUrl}/api/rcm/finding/risk/${findingsId}/all`;
    return this.http.get<any>(url);
  }

  public getListViewAllFindings(iapSrNo): Observable<any> {
    const url: string = `${this.fwUrl}/api/rcm/finding/all/${iapSrNo}`;
    return this.http.get<any>(url);
  }

  public deActivateCall(url,payload):Observable<any>{
    let curl:string=`${this.fwUrl}/${url}`
    return this.http.put(curl,payload)
  }

  // <!---- Draft Report ----->
  public getAllDrafts(individualAuditPlanSrno): Observable<any> {
    const url: string = `${this.fwUrl}/api/rcm/draft-report/${individualAuditPlanSrno}`;
    return this.http.get<any>(url);
  }

  public getAllUsers(auditableString): Observable<any> {
    const url: string = `${this.umUrl}/users/role/viewer/?auditableEntitiesAsCSV=${auditableString}`;
    return this.http.get<any>(url);
  }

  public saveDrafts(data){
    let url=`${this.fwUrl}/api/rcm/draft-report/save`;
    return this.http.post(url,data)
  }

  public deleteParticipants(participantId){
    let url=`${this.fwUrl}/api/rcm/draft-report/participants/${participantId}`;
    return this.http.delete(url)
  }


  public submitDraft(url,data):Observable<any>{
    let curl=`${this.fwUrl}/${url}`
    return this.http.post(curl,data);
  }

  // <!---PDF Draft Report ---!>

  public genPdfReport(data): Observable<Blob> {
    const url: string = `${this.fwUrl}/api/rcm/finding/report/draft/pdf`;
    return this.http.post(url, data, { responseType: 'blob' });
  }

  public viewPdfReport(data): Observable<Blob> {
    const url: string = `${this.fwUrl}/api/rcm/finding/report/view/draft/pdf`;
    return this.http.post(url, data, { responseType: 'blob' });
  }

  public getPdfStatus(individualAuditPlanSrno): Observable<any> {
    const url: string = `${this.fwUrl}/api/rcm/finding/report/draft/pdf/${individualAuditPlanSrno}/details`;
    return this.http.get<any>(url);
  }

  // Closing-Meeting

  public getMeetingDetails(individualAuditPlanSrno): Observable<any> {
    const url: string = `${this.fwUrl}/api/rcm/closing-meeting/${individualAuditPlanSrno}`;
    return this.http.get<any>(url);
  }

  public saveMOM(data): Observable<any> {
    const url: string = `${this.fwUrl}/api/rcm/closing-meeting`;
    return this.http.post<any>(url, data);
  }

  public submitClosingMeeting(url,data):Observable<any>{
    let curl=`${this.fwUrl}/${url}`
    return this.http.put(curl,data);
  }

  // Management-Comments

  public getManagerCmts(individualAuditPlanSrno): Observable<any> {
    const url: string = `${this.fwUrl}/api/rcm/management-comments/approved-risks/?individualAuditPlanId=${individualAuditPlanSrno}`;
    return this.http.get<any>(url);
  }

  public getAllFindingsByRiskId(riskId): Observable<any> {
    const url: string = `${this.fwUrl}/api/rcm/management-comments/risk/${riskId}/all`;
    return this.http.get<any>(url);
  }

  public saveAllComments(data): Observable<any> {
    const url: string = `${this.fwUrl}/api/rcm/management-comments/save-all`;
    return this.http.post<any>(url, data);
  }

  // Final Report
  public saveAndSubmitFinalReport(data): Observable<any> {
    const url: string = `${this.fwUrl}/api/rcm/final-report/save`;
    return this.http.post<any>(url, data);
  }

  public getApprovedDrafts(individualAuditPlanSrno): Observable<any> {
    const url: string = `${this.fwUrl}/api/rcm/final-report/approved-drafts/${individualAuditPlanSrno}`;
    return this.http.get<any>(url);
  }

  // <!--- PDF Final Report ---!>

   public genFinalPdfReport(data): Observable<Blob> {
    const url: string = `${this.fwUrl}/api/rcm/finding/report/final/pdf`;
    return this.http.post(url, data, { responseType: 'blob' });
  }

  public viewFinalPdfReport(data): Observable<Blob> {
    const url: string = `${this.fwUrl}/api/rcm/finding/report/view/final/pdf`;
    return this.http.post(url, data, { responseType: 'blob' });
  }

  public publishFinalPdfReport(data): Observable<Blob> {
    const url: string = `${this.fwUrl}/api/rcm/finding/report/publish/final/pdf`;
    return this.http.post(url, data, { responseType: 'blob' });
  }

  // <!--- Survey Report ---!>

  public getSurveyList(individualAuditPlanSrno): Observable<any> {
    const url: string = `${this.surveyUrl}/api/survey/templates?individualAuditPlanSrno=${individualAuditPlanSrno}`;
    return this.http.get<any>(url);
  }

  public viewTemplateById(templateId): Observable<any> {
    const url: string = `${this.surveyUrl}/api/survey/templates/${templateId}`;
    return this.http.get<any>(url);
  }

  public publishSurvey(data): Observable<Blob> {
    const url: string = `${this.surveyUrl}/api/survey/publish`;
    return this.http.post<any>(url, data);
  }

  public getSurveyFilldedData(surveyDetails): Observable<any> {
    const url: string = `${this.surveyUrl}/api/survey/questions?auditeeId=${surveyDetails.auditeeId}&individualAuditPlanSrno=${surveyDetails.individualAuditPlanSrno}`;
    // const url: string = `${this.surveyUrl}/api/survey/questions?auditeeId=1001&individualAuditPlanSrno=381`;
    return this.http.get<any>(url);
  }

  public submitSurvey(data): Observable<Blob> {
    const url: string = `${this.surveyUrl}/api/survey/submit`;
    return this.http.post<any>(url, data);
  }
}
