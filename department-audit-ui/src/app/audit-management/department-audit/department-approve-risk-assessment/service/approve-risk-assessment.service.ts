import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, forkJoin } from 'rxjs';
import { finalize, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { KendoLoaderService } from 'src/app/services/kendo-loader.service';

@Injectable({
  providedIn: 'root',
})
export class ApproveRiskAssessmentService {
  public baseUrl = environment.masterManagementURL;
  public localBaseUrl = 'http://localhost:9014';
  // public localBaseUrl = environment.auditDeclarationUrl;

  constructor(
    private http: HttpClient,
    private loadingService: KendoLoaderService
  ) {}

  public getApproveRiskAssessments(approverId: string): Observable<any> {
    const url: string = `${this.localBaseUrl}/api/risk-assessments/approvelist/${approverId}`;
    return this.http.get<any>(url);
  }

    public getRiskAssessmentsHistory(sNo: string): Observable<any> {
    const url: string = `${this.localBaseUrl}/api/risk-assessments/${sNo}/history`;
    return this.http.get<any>(url);
  }

      public exportPDF(userName: any): Observable<Blob> {
    return this.http.get(
      `${this.localBaseUrl}/api/risk-assessments/dashboard/download/pdf`,
      { responseType: "blob" },
    );
  }

    public exportExcel(userName: string,approverId: string): Observable<Blob> {
    const params = new HttpParams().set("username", userName);
    return this.http.get(
      `${this.localBaseUrl}/api/risk-assessments/approvelist/${approverId}/download-excel`,
      {
        params,
        responseType: "blob",
      },
    );
  }
}
