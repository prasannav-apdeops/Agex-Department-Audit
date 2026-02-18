import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, forkJoin } from "rxjs";
import { finalize, map } from "rxjs/operators";
import { environment } from "src/environments/environment";
import { KendoLoaderService } from "src/app/services/kendo-loader.service";

@Injectable({
  providedIn: "root",
})
export class DepartmentScoreCardService {
  public baseUrl = environment.masterManagementURL;
  public devBaseUrl = "http://192.168.0.160:8280/grc/agex";
  public localBaseUrl = "http://localhost:9014";
  // public localBaseUrl = environment.auditDeclarationUrl;

  constructor(
    private http: HttpClient,
    private loadingService: KendoLoaderService,
  ) {}

  public getScoreCard(risk_assessment_s_no: Number): Observable<any> {
    this.loadingService.show();
    const url = `${this.localBaseUrl}/api/risk-assessments/score-card/${risk_assessment_s_no}`;
    return this.http
      .post<any>(url, {})
      .pipe(finalize(() => this.loadingService.hide()));
  }

  public updateScoreCard(
    payload: any,
    risk_assessment_s_no: Number,
  ): Observable<any> {
    const url: string = `${this.localBaseUrl}/api/risk-assessments/score-card/${risk_assessment_s_no}`;
    return this.http.put<any>(url, payload);
  }
}
