import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
// import { KendoLoaderService } from 'src/app/services/kendo-loader.service';


@Injectable({
  providedIn: 'root',
})
export class AuditEngagementService {
  public baseUrl = environment.auditUrl;
  public localBaseUrl = environment.rcmurl;
  public usrMgmntUrl=environment.userManagementUrl;
  public maSrNo: any;
  public maFy: any;
  public maPlanId: any;

  constructor(
    private http: HttpClient,
    private translate: TranslateService,
    // private loadingService: KendoLoaderService
  ) {}

  // pdf service 
  public getPDF(individualPlanId) {
    //this.loadingService.show();
    return this.http
      .get(`${this.localBaseUrl}/api/audit/planning-memo/pdf`, {
        params: { individualPlanId },
        responseType: 'blob',
      })
      .pipe(
        map((response) => {
          return response;
        }),
        //this.loadingService.show();
      );
  }

  public getKickOffInitiatePDF(individualPlanId) {
    //this.loadingService.show();
    return this.http
      .get(`${this.localBaseUrl}/api/audit/initiate-kick-off/pdf`, {
        params: { individualPlanId },
        responseType: 'blob',
      })
      .pipe(
        map((response) => {
          return response;
        }),
        //this.loadingService.show();
      );
  }

  public getKickOffMeetingPDF(individualPlanId) {
    //this.loadingService.show();
    return this.http
      .get(`${this.localBaseUrl}/api/audit/meeting-kick-off/pdf`, {
        params: { individualPlanId },
        responseType: 'blob',
      })
      .pipe(
        map((response) => {
          return response;
        }),
        //this.loadingService.show();
      );
  }

  public getLorPDF(individualPlanId) {
    //this.loadingService.show();
    return this.http
      .get(`${this.localBaseUrl}/api/audit/lor/pdf`, {
        params: { individualPlanId },
        responseType: 'blob',
      })
      .pipe(
        map((response) => {
          return response;
        }),
        //this.loadingService.show();
      );
  }

  public getPuPDF(individualPlanId) {
    //this.loadingService.show();
    return this.http
      .get(`${this.localBaseUrl}/api/audit/pu/pdf`, {
        params: { individualPlanId },
        responseType: 'blob',
      })
      .pipe(
        map((response) => {
          return response;
        }),
        //this.loadingService.show();
      );
  }



  public getAllPlanningMemorandum(individualAuditPlanId): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit`;
    const params = new HttpParams().set(
      'individualAuditPlanId',
      individualAuditPlanId
    );
    return this.http.get<any>(url, { params }).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public getKeyMilestones(individualAuditPlanId: string): Observable<any[]> {
    //this.loadingService.show();
    const url = `${this.localBaseUrl}/api/audit/milestones`;
    const params = new HttpParams().set(
      'individualAuditPlanId',
      individualAuditPlanId
    );
    return this.http.get<any[]>(url, { params }).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public savePlanningMemorandum(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/save`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public savePlanningMemorandumMileStones(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/savemilestones`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public saveKickOffMeeting(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/save/kickoff/initiateMeeting`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public saveKickOffMomAttendees(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/save/kickoff/attendees`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public getAllKickOffMeeting(individualAuditPlanId): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/get/kickoff/initiateMeeting`;
    const params = new HttpParams().set(
      'individualAuditPlanId',
      individualAuditPlanId
    );
    return this.http.get<any>(url, { params }).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public getKickOffAttendees(meetingId: number): Observable<any[]> {
    //this.loadingService.show();
    const url = `${this.localBaseUrl}/api/audit/get/kickoff/attendees`;
    const params = new HttpParams().set('meetingId', meetingId);
    return this.http.get<any[]>(url, { params }).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public getActionPlan(individualAuditPlanId): Observable<any[]> {
    //this.loadingService.show();
    const url = `${this.localBaseUrl}/api/audit/get/actionplan`;
    const params = new HttpParams().set(
      'individualAuditPlanId',
      individualAuditPlanId
    );
    return this.http.get<any[]>(url, { params }).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public saveActionPlan(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/save/actionplan`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public getLor(individualAuditPlanId): Observable<any> {
    //this.loadingService.show();
    const url = `${this.localBaseUrl}/api/audit/get/lor`;
    const params = new HttpParams().set(
      'individualAuditPlanId',
      individualAuditPlanId
    );
    return this.http.get<any[]>(url, { params }).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public saveLorData(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/save/lor`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public savePuDocument(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/save/pu/document`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public getPuDocument(individualAuditPlanId): Observable<any> {
    //this.loadingService.show();
    const url = `${this.localBaseUrl}/api/audit/get/pu/document`;
    const params = new HttpParams().set(
      'individualAuditPlanId',
      individualAuditPlanId
    );
    return this.http.get<any[]>(url, { params }).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public savePuProcess(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/save/pu/process`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }

  public getPuProcess(individualAuditPlanId): Observable<any> {
    //this.loadingService.show();
    const url = `${this.localBaseUrl}/api/audit/get/pu/process`;
    const params = new HttpParams().set(
      'individualAuditPlanId',
      individualAuditPlanId
    );
    return this.http.get<any[]>(url, { params }).pipe(
      map((response) => {
        return response;
      }),
      //this.loadingService.show();
    );
  }
  getAuditList(aeid):Observable<any>{
     const url: string = `${this.usrMgmntUrl}/users/role/auditee/?auditableEntitiesAsCSV=${aeid}`;
    return this.http.get(url);
  }

}
