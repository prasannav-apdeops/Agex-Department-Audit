import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, forkJoin } from 'rxjs';
import { finalize, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { KendoLoaderService } from 'src/app/services/kendo-loader.service';

@Injectable({
  providedIn: 'root',
})
export class DepartmentRiskScoreService {
  public baseUrl = environment.masterManagementURL;
  public devBaseUrl = 'http://192.168.0.160:8280/grc/agex';
  public localBaseUrl = 'http://localhost:9014';
  // public localBaseUrl = environment.auditDeclarationUrl;

  constructor(
    private http: HttpClient,
    private loadingService: KendoLoaderService
  ) {}

  public getAllRiskAssessments(): Observable<any> {
    this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/department-audit/risk-assessments/getall`;
    return this.http.get<any>(url).pipe(
      map((response) => response),
      finalize(() => this.loadingService.hide())
    );
  }

  public createNewAssessments(risks: any): Observable<any> {
    this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/department-audit/risk-assessments/create`;
    return this.http.post<any>(url, risks).pipe(
      map((response) => {
        return response;
      }),
      finalize(() => this.loadingService.hide())
    );
  }

  public deleteRiskAssessment(riskAssessmentId: string): Observable<any> {
    this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/department-audit/risk-assessments/delete/${riskAssessmentId}`;
    return this.http.delete<any>(url).pipe(
      map((response) => {
        return response;
      }),
      finalize(() => this.loadingService.hide())
    );
  }

  public exportPDF(payload: any): Observable<Blob> {
    this.loadingService.show();
    return this.http
      .get(
        `${this.localBaseUrl}/api/audit-charter/dashboard/download/pdf/${payload.declaration}`,
        { responseType: 'blob' }
      )
      .pipe(finalize(() => this.loadingService.hide()));
  }

  public exportExcel(payload: any): Observable<Blob> {
    this.loadingService.show();
    return this.http
      .get(
        `${this.localBaseUrl}/api/audit-charter/dashboard/download/excel/${payload.declaration}`,
        { responseType: 'blob' }
      )
      .pipe(finalize(() => this.loadingService.hide()));
  }

  public getDepartment(): Observable<any> {
    const url = `${this.devBaseUrl}/mmt/1/mdm/department/find/all`;
    return this.http.post<any>(url, {});
  }

  public getApprover(): Observable<any> {
    const url = `${this.devBaseUrl}/usermgmt/1/users/user/view`;
    return this.http.post<any>(url, {});
  }
}
