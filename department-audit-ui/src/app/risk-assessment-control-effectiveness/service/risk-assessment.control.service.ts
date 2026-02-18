import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { CreateRiskAssessmentControlDetails, RiskAnalysisAndClassification, RiskContainment,RcsaReportsComponent, RiskInformationDetails, RiskQuantification } from '../model/risk-assessment-control'
@Injectable({
  providedIn: 'root'
})
export class RiskAssessmentControlService {

  constructor(private http: HttpClient, private translate: TranslateService) { }

  public baseUrl = environment.userManagementUrl;
  public assetRegister = environment.assetRegister;
  public createAssessmentDetails: CreateRiskAssessmentControlDetails;
  public riskQuantification: RiskQuantification
  public riskContainment: RiskContainment
  public riskControlInformation: RiskInformationDetails;
  public tabActive = new BehaviorSubject('')
  public riskRegisterAssessment = new BehaviorSubject('');
  public getLangVal(langKey): any {
    return this.translate.instant(langKey);
  }

  public getAllOrganizations(): Observable<any> {
    return this.http.post(`${this.baseUrl}/org/find/all`, null);
  }

  public getAllMaster(): Observable<any> {
    return this.http.post(`${this.baseUrl}/risk/master/dropdown`, null);
  }
  public getAllDepartment(): Observable<any> {
    return this.http.post(`${this.baseUrl}/department/find/all`, null);
  }


  public createRiskAssessmentControl(createJson: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/new`, createJson);
  }
  public allResumeRiskAssessment(): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/find/all`, null);
  }

  public getParticularRiskDetails(itriskId: any): Observable<any> {
    return this.http.get(`${this.assetRegister}/itrisk/find/${itriskId}`);
  }
  public addRiskQuantification(riskQuantification: RiskQuantification): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/quantification/new`, riskQuantification);
  }
  public getRiskQuantificationParticular(itriskId: any): Observable<any> {
    return this.http.get(`${this.assetRegister}/itrisk/quantification/find/itrisk/${itriskId}`);
  }

  public modifyRiskQuantification(riskQuantificationModify: RiskQuantification): Observable<any> {
    return this.http.put(`${this.assetRegister}/itrisk/quantification/modify`, riskQuantificationModify);
  }


  public addRiskContainmentStatus(riskContainment: RiskContainment): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/status/new`, riskContainment);
  }

  public updateRiskContainmentStatus(riskContainment: RiskContainment): Observable<any> {
    return this.http.put(`${this.assetRegister}/itrisk/status/modify`, riskContainment);
  }
  public getRiskContainmentStatusParticular(itriskId: any): Observable<any> {
    return this.http.get(`${this.assetRegister}/itrisk/status/find/itrisk/${itriskId}`);
  }

  public getAttachments(statusId): Observable<any> {
    const url: string = `${this.assetRegister}/itrisk/status/attachment/view/${statusId}`;
    return this.http.get<any>(url);
  }
  public getDownloadAttachments(docId): Observable<any> {
    const url: string = `${this.assetRegister}/itrisk/status/doc/${docId}`;
    return this.http.get<any>(url);
  }
  public deleteAttachment(docID): Observable<any> {
    const url: string = `${this.assetRegister}/itrisk/status/attachment/remove/${docID}`;
    return this.http.put<any>(url, docID);
  }


  public addRiskAnalysisClassification(riskAnalysis: RiskAnalysisAndClassification): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/analysis/classification/new`, riskAnalysis);
  }
  public getAnalysisClassificationID(itriskId: any): Observable<any> {
    return this.http.get(`${this.assetRegister}/itrisk/analysis/classification/find/itrisk/${itriskId}`);
  }

  public updateRiskAnalysisClassification(riskAnalysis: RiskAnalysisAndClassification): Observable<any> {
    return this.http.put(`${this.assetRegister}/itrisk/analysis/classification/modify`, riskAnalysis);
  }
  public getClassificationDropdown(): Observable<any> {
    return this.http.get(`${this.assetRegister}/itrisk/dropdownvalues`);
  }

  public riskResponseUpdate(riskResponseUpdate: RiskAnalysisAndClassification): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/analysis/riskresponse/update`, riskResponseUpdate);
  }
  public getControlResponse(id:any): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/analysis/riskresponse/find/analysisclassification/${id}`,null);
  }
  public getControlResponses(id:any): Observable<any> {
    return this.http.get(`${this.assetRegister}/itrisk/analysis/riskresponse/find/control/${id}`);
  }

  public saveControlNew(controlResponse): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/analysis/control/new`,controlResponse);
  }
  public updateControlNew(controlResponse): Observable<any> {
    return this.http.put(`${this.assetRegister}/itrisk/analysis/control/modify`,controlResponse);
  }

  public getControlFindByID(id): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/analysis/control/find/analysisclassification/${id}`,null);
  }
  public getControlDelete(controlResponse): Observable<any> {
    return this.http.put(`${this.assetRegister}/itrisk/analysis/control/remove`,controlResponse);
  }

  public approveRejectRisk(approveRejectJson: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/workflow/approval/status/new`, approveRejectJson);
  }
  public submitForApproval(approval: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/workflow/approval`, approval);
  }

  public approvalRejectHistory(approveRejectJson: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/workflow/approval/history/find`, approveRejectJson);
  }


  public approveRejectRiskMultiselect(approveRejectJson: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/workflow/approval/status/new/multiselect`, approveRejectJson);
  }

  public getFindRiskRegisterAssessment(itriskId: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/assessment/register/find/risk/${itriskId}`,null);
  }
  
  //RCSA REPORTS
  public assessmentPendingforApproval(RcsaReportsComponent: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/reports/assessment/pending/approval`, RcsaReportsComponent);
  }


  public generateRCSAExcelReport(RcsaReportsComponent: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/reports/generate/rcsa/excel`, RcsaReportsComponent, { responseType: "blob" });
  }

  public evaludationControlSave(formJson:any): Observable<any> {
    return this.http.post(`${this.assetRegister}/evalutaion/status/new`, formJson);
  }

  public evaludationControlUpdate(formJson:any): Observable<any> {
    return this.http.put(`${this.assetRegister}/evalutaion/status/modify`, formJson);
  }

  public getEvaludationControl(evalutaionID: any,itRiskID:any): Observable<any> {
    return this.http.get(`${this.assetRegister}/evalutaion/status/find/control/${evalutaionID}/itrisk/${itRiskID}`);
  }


  public getRiskRegisterReportsExcel(RcsaReportsComponent: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/reports/risk/register/excel`, RcsaReportsComponent, { responseType: "blob" });
  }

  public getRiskRegsiterReport(RiskRegisterJson:any): Observable<any> {
    return this.http.post(`${this.assetRegister}/reports/risk/register`, RiskRegisterJson);
  }


  public getAttachmentsEvalutation(refID): Observable<any> {
    const url: string = `${this.assetRegister}/evalutaion/status/attachment/view/${refID}`;
    return this.http.get<any>(url);
  }

  public getDownloadEvalutation(docId): Observable<any> {
    return this.http.get<any>(`${this.assetRegister}/evalutaion/status/doc/${docId}`);
  }

  public getDeleteEvalutation(docId): Observable<any> {
    return this.http.put<any>(`${this.assetRegister}/evalutaion/status/attachment/remove/${docId}`, null);
  }


  public filterInherentMapList(finalJson:any): Observable<any> {
    const url: string = `${this.assetRegister}/dashboard/inherent/list`;
    return this.http.post<any>(url, finalJson);
  }

  public filterResidualMapList(finalJson:any): Observable<any> {
    const url: string = `${this.assetRegister}/dashboard/residual/list`;
    return this.http.post<any>(url, finalJson);
  }

//Risk Quantification Hitory
  public getRiskQuantificationHistory(itriskId: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/quantification/history/itrisk/${itriskId}`,null);
  }

  //Risk Analysis Classfication History
  public getRiskAnalysisClassficationHistory(itriskId: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/analysis/classification/history/itrisk/${itriskId}`,null);
  }


   //Risk Containtment Status History
   public getRiskContaintmentStatusHistory(itriskId: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/status/history/itrisk/${itriskId}`,null);
  }

   //Pending Periodic Report
  // public getPendingPeriodicReport(PendingPeriodicJson:any): Observable<any> {
  //   return this.http.post(`${this.assetRegister}/reports/risk/register`, PendingPeriodicJson);
  // }

  public getEWRAReportDetails(RiskRegisterJson:any): Observable<any> {
    return this.http.post(`${this.assetRegister}/reports/risk/ewrareport`, RiskRegisterJson);
  }
 

  public getEWRAXLReportDetails(RcsaReportsComponent: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/reports/risk/ewrareport/excel`, RcsaReportsComponent, { responseType: "blob" });
  }
 


  // Pending Control Effecitveness
  public getControlEffectiveness(controlEffectiveness:any): Observable<any> {
    return this.http.post(`${this.assetRegister}/reports/risk/control/effectiveness`, controlEffectiveness);
  }

  public getControlEffectivenessExcel(controlEffectiveness: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/reports/risk/control/effectiveness/excel`, controlEffectiveness, { responseType: "blob" });
  }
  // Pending Perform Periodic Risk Assessment
  public getPerformPeriodicRiskAssessmentReportsExcel(RcsaReportsComponent: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/reports/risk/periodic/assessment/excel`, RcsaReportsComponent, { responseType: "blob" });
  }

  public getPerformPeriodicRiskAssessmentReport(RiskRegisterJson:any): Observable<any> {
    return this.http.post(`${this.assetRegister}/reports/risk/peridoc/assessment`, RiskRegisterJson);
  }

  public getRiskAnalysisClassficationControlHistory(riskAnalysisClassificationId: any): Observable<any> {
    return this.http.post(`${this.assetRegister}/itrisk/analysis/classification/control/history/${riskAnalysisClassificationId}`,null);
  }
   /**delete RiskAssessment**/
  public deleteRiskAssessment(risk): Observable<any> {
    return this.http.put(`${this.assetRegister}/itrisk/remove`, risk);
  }

}