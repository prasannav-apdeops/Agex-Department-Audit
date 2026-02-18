import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, forkJoin } from 'rxjs';
import { finalize, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { KendoLoaderService } from 'src/app/services/kendo-loader.service';

@Injectable({
  providedIn: 'root',
})
export class DepartmentLorService {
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
}
