import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, forkJoin } from "rxjs";
import { finalize, map } from "rxjs/operators";
import { environment } from "src/environments/environment";
import { KendoLoaderService } from "src/app/services/kendo-loader.service";

@Injectable({
  providedIn: "root",
})
export class RiskAddInfoService {
  public userUrl = environment.userManagementUrl;
  public mastertUrl = environment.masterManagementURL;
  public localBaseUrl = "http://localhost:9014";
  // public localBaseUrl = environment.auditDeclarationUrl;

  constructor(
    private http: HttpClient,
    private loadingService: KendoLoaderService,
  ) {}

  public getRiskAssessmentsById(riskAssessmentId: string): Observable<any> {
    const params = new HttpParams().set("riskAssessmentId", riskAssessmentId);
    const url = `${this.localBaseUrl}/api/risk-assessments/by-id`;
    return this.http.get<any>(url, { params });
  }

  public updateRiskAssessment(risks: any): Observable<any> {
    const url: string = `${this.localBaseUrl}/api/risk-details`;
    return this.http.put<any>(url, risks);
  }

  public getRiskDetails(raSNo: any): Observable<any> {
    const params = new HttpParams().set("raSNo", raSNo);
    const url = `${this.localBaseUrl}/api/risk-details`;
    return this.http.get<any>(url, { params });
  }

  public getInherentRisk(rdSno: string): Observable<any> {
    const url = `${this.localBaseUrl}/api/inherent-risk/details/${rdSno}`;
    return this.http.get<any>(url, {});
  }

  public createRiskDetails(risks: any): Observable<any> {
    const url: string = `${this.localBaseUrl}/api/risk-details`;
    return this.http.post<any>(url, risks);
  }

  public saveOrUpdateInherentRisk(inherent: any): Observable<any> {
    const url: string = `${this.localBaseUrl}/api/inherent-risk`;
    return this.http.post<any>(url, inherent);
  }

  public saveOrUpdateResidualRisk(residual: any): Observable<any> {
    const url: string = `${this.localBaseUrl}/api/residual-risk`;
    return this.http.post<any>(url, residual);
  }

  public saveOrUpdateContingencyPlan(plan: any): Observable<any> {
    const url: string = `${this.localBaseUrl}/api/contigency-plan`;
    return this.http.post<any>(url, plan);
  }

  public updateRiskDetail(risks: any, sNo: any): Observable<any> {
    const url: string = `${this.localBaseUrl}/api/risk-details/${sNo}`;
    return this.http.put<any>(url, risks);
  }

  public getMainScope(): Observable<any> {
    const url = `${this.mastertUrl}/mdm/scopemaster/find/all`;
    return this.http.get<any>(url, {});
  }

  public getSubScope(mainScopeId: number): Observable<any> {
    const url = `${this.mastertUrl}/mdm/subscope/${mainScopeId}/find/all`;
    return this.http.post<any>(url, {});
  }

  public getRiskOwner(): Observable<any> {
    const url = `${this.userUrl}/users/user/view`;
    return this.http.get<any>(url, {});
  }

  public setActiveOrInactive(sNo: string, data: any): Observable<any> {
    const url = `${this.localBaseUrl}/api/risk-details/active`;
    return this.http.post(url, data, {
      params: { sNo },
    });
  }

  public updateAssessments(
    payload: any,
    riskAssessmentId: any,
  ): Observable<any> {
    const url = `${this.localBaseUrl}/api/risk-assessments/update`;
    return this.http.post<any>(url, payload, {
      params: { riskAssessmentId },
    });
  }

  public exportPDF(userName: any): Observable<Blob> {
    return this.http.get(`${this.localBaseUrl}/api/risk-details/download-pdf`, {
      responseType: "blob",
    });
  }

  public exportExcel(userName: string, raSNo: any): Observable<Blob> {
    const params = new HttpParams()
      .set("username", userName)
      .set("raSNo", raSNo.toString());
    return this.http.get(
      `${this.localBaseUrl}/api/risk-details/download-excel`,
      {
        params,
        responseType: "blob",
      },
    );
  }
}
