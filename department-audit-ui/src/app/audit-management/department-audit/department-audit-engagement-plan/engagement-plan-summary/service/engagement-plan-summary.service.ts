import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, forkJoin } from 'rxjs';
import { finalize, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { KendoLoaderService } from 'src/app/services/kendo-loader.service';

@Injectable({
  providedIn: 'root',
})
export class EngagementPlanSummaryService {
  public baseUrl = environment.masterManagementURL;
  public localBaseUrl = 'http://localhost:9014';
  // public localBaseUrl = environment.auditDeclarationUrl;

  constructor(
    private http: HttpClient,
    private loadingService: KendoLoaderService,
  ) {}

  public getRiskAssessmentsById(riskAssessmentId: string): Observable<any> {
    const params = new HttpParams().set('riskAssessmentId', riskAssessmentId);
    const url = `${this.localBaseUrl}/api/risk-assessments/by-id`;
    return this.http.get<any>(url, { params });
  }

  public getRiskDetails(raSNo: any): Observable<any> {
    const params = new HttpParams().set('raSNo', raSNo);
    const url = `${this.localBaseUrl}/api/risk-details`;
    return this.http.get<any>(url, { params });
  }

  public acceptAssessment(
    riskAssessmentId: string,
    payload: any,
  ): Observable<any> {
    const url = `${this.localBaseUrl}/api/risk-assessments/accept`;
    return this.http.post(url, payload, {
      params: { riskAssessmentId },
    });
  }

  public declineAssessment(
    riskAssessmentId: string,
    payload: any,
  ): Observable<any> {
    const url = `${this.localBaseUrl}/api/risk-assessments/decline`;
    return this.http.post(url, payload, {
      params: { riskAssessmentId },
    });
  }

  public exportPDF(userName: any): Observable<Blob> {
    return this.http.get(`${this.localBaseUrl}/api/risk-assessments/reviewlist/download-pdf`, {
      responseType: "blob",
    });
  }

  public exportExcel(userName: string): Observable<Blob> {
    const params = new HttpParams()
      .set("username", userName);
    return this.http.get(
      `${this.localBaseUrl}/api/risk-assessments/reviewlist/download-excel`,
      {
        params,
        responseType: "blob",
      },
    );
  }
}
