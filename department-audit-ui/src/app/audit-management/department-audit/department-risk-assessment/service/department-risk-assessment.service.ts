import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, forkJoin } from "rxjs";
import { finalize, map } from "rxjs/operators";
import { environment } from "src/environments/environment";
import { KendoLoaderService } from "src/app/services/kendo-loader.service";

@Injectable({
  providedIn: "root",
})
export class DepartmentRiskAssessmentService {
  public mastertUrl = environment.masterManagementURL;
  public userUrl = environment.userManagementUrl;
  //public devBaseUrl = 'http://192.168.1.80:8280/grc/agex';
  public localBaseUrl = "http://localhost:9014";
  // public localBaseUrl = environment.auditDeclarationUrl;

  constructor(
    private http: HttpClient,
    private loadingService: KendoLoaderService,
  ) {}

  public getAllRiskAssessments(): Observable<any> {
    const url: string = `${this.localBaseUrl}/api/risk-assessments`;
    return this.http.get<any>(url);
  }

  public createNewAssessments(risks: any): Observable<any> {
    const url: string = `${this.localBaseUrl}/api/risk-assessments`;
    return this.http.post<any>(url, risks);
  }

  public deleteRiskAssessment(riskAssessmentId: string): Observable<any> {
    const url: string = `${this.localBaseUrl}/api/department-audit/risk-assessments/delete/${riskAssessmentId}`;
    return this.http.delete<any>(url);
  }

  public exportPDF(userName: any): Observable<Blob> {
    return this.http.get(
      `${this.localBaseUrl}/api/audit-charter/dashboard/download/pdf`,
      { responseType: "blob" },
    );
  }

  public exportExcel(userName: string): Observable<Blob> {
    const params = new HttpParams().set("username", userName);
    return this.http.get(
      `${this.localBaseUrl}/api/risk-assessments/download-excel`,
      {
        params,
        responseType: "blob",
      },
    );
  }

  public getDepartment(): Observable<any> {
    const url = `${this.mastertUrl}/mdm/department/find/all`;
    return this.http.post<any>(url, {});
  }

  public getApprover(): Observable<any> {
    const url = `${this.userUrl}/users/user/view`;
    return this.http.get<any>(url, {});
  }

  public getUserName(userId: string): Observable<string> {
    const url = `${this.userUrl}/users/user/view`;
    return this.http.get<any>(url).pipe(
      map((response) => {
        const users = response?.result || [];
        const matchedUser = users.find((u: any) => u.id === userId);
        return matchedUser?.name || userId;
      }),
    );
  }

  //   public getApprover(): Observable<any> {
  //   const url: string = `${this.userUrl}/users/user/view`;
  //   return this.http.get<any>(url);
  // }

  public setActiveOrInactive(
    riskAssessmentId: string,
    data: any,
  ): Observable<any> {
    const url = `${this.localBaseUrl}/api/risk-assessments/active`;
    return this.http.post(url, data, {
      params: { riskAssessmentId },
    });
  }
}
