import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuditPlan } from '../models/audit-plan';
import { IndividualAuditPlan } from '../models/individual-ap';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuditService {

  public baseUrl = environment.auditUrl;
  public localBaseUrl = environment.rcmurl;  
  public usrMgmntUrl = environment.userManagementUrl;
  
  public auditPlan: AuditPlan;
  public individualAuditPlan: IndividualAuditPlan;
  public maSrNo: any;
  public maFy: any;
  public maPlanId: any;
  detailAuditId:any;
  routingPath:any;
  isIapExist: any;
  public fromSideMenu: any;
  constructor(private http: HttpClient, private translate: TranslateService) { }

    public getAllMasterAuditPlans(): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans`;
      return this.http.get<any>(url);
    }

    /**get all dropdown values**/
    public getAllfyList(): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/fyList`;
      return this.http.get<any>(url);
    }

    public getFetchMasterAuditPlanId(year: any): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${year}/mapId`;
      return this.http.get<any>(url);
    }

    public createAuditPlan(auditPlan: AuditPlan) {
        const url: string = `${this.baseUrl}/master/audit/plans/plan`;
        return this.http.put(url, auditPlan);
    }

    /**update risk**/
    public updateAuditPlan(kri) {
      const url: string = `${this.baseUrl}/kri/modify`;
      return this.http.put(url, kri);
    }

    public getAllRiskSummaryData(finYr): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/risk/${finYr}/summary`;
      return this.http.get(url);
    }

    public getAllScoreCardData(finYr): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/risk/${finYr}/score`;
      return this.http.get(url);
    }

    public inactiveKRI(srNo, remarksObj) {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${srNo}/deactivate`;
      return this.http.put(url, remarksObj);
    }

    public activeKRI(srNo, remarksObj) {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${srNo}/activate`;
      return this.http.put(url, remarksObj);
    }

    public getAllMAwithFY(apSrNo, finYr): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${apSrNo}/${finYr}/fyDetails`;
      return this.http.get<any>(url);
    }

    public getAllStgWiseBrkp(apSrNo, finYr): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${apSrNo}/${finYr}/stageWiseBreakUp/manDays`;
      return this.http.get<any>(url);
    }

    public SaveStgWiseBrkp(apSrNo, result): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${apSrNo}/stageWiseBreakUp/manDays`;
      return this.http.post<any>(url, result);
    }

    public getAllAPwithMD(apSrNo, fy): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${apSrNo}/${fy}/annualAuditPlan`;
      return this.http.get<any>(url);
    }

    public saveAllAPwithMD(apSrNo, result): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${apSrNo}/annualAuditPlan`;
      return this.http.post(url, result);
    }


    public saveMAwithFY(apSrNo,result): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${apSrNo}/fyDetails`;
        return this.http.post(url, result);
    }

    public getInHouseData(apSrNo): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${apSrNo}/manDays/perResource`;
      return this.http.get<any>(url);
    }

    public saveInHouseData(apSrNo, result): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${apSrNo}/manDays/perResource`;
      return this.http.post<any>(url, result);
    }

    public getStgWiseBrkpTotal(apSrNo): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${apSrNo}/resourceWiseBreakUp/remainingManDays`;
      return this.http.get<any>(url);
    }

    public getRsrWiseBrkUpData(apSrNo, finYr): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${apSrNo}/${finYr}/resourceWiseBreakUp`;
      return this.http.get<any>(url);
    }

    public saveRsrWiseBrkp(apSrNo, result): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${apSrNo}/resourceWiseBreakUp`;
      return this.http.post<any>(url, result);
    }

    public getBudgetOutSourceData(apSrNo, finYr): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${apSrNo}/${finYr}/budgetOutsourcing`;
      return this.http.get<any>(url);
    }

    public saveBudgetOutSourceData(apSrNo, result): Observable<any> {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${apSrNo}/budgetOutsourcing`;
      return this.http.post<any>(url, result);
    }

    public getDetailService(planId, finYr):Observable<any>{
      let url=this.baseUrl+"/master/audit/plans/plan/"+planId+"/"+finYr+"/detailedScope"
      return this.http.get<any>(url);
    }

    public saveDetail(planId,data):Observable<any>{
      let url=this.baseUrl+"/master/audit/plans/plan/"+planId+"/detailedScope"
      return this.http.post<any>(url,data);
    }

    public updateDetail(planId,data):Observable<any>{
      let url=this.baseUrl+"/master/audit/plans/plan/"+planId+"/detailedScope"
      return this.http.post<any>(url,data);
    }

    public submitAP(remarksObj) {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/submit`;
      return this.http.put(url, remarksObj);
    }

    public rejectAP(srNo, remarksObj) {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${srNo}/reject`;
      return this.http.put(url, remarksObj);
    }

    public approveAP(srNo, remarksObj) {
      const url: string = `${this.baseUrl}/master/audit/plans/plan/${srNo}/approve`;
      return this.http.put(url, remarksObj);
    }
    
    //<-- **** Individual AuditPlan **** -->
    public getAllIapLists(): Observable<any> {
      const url: string = `${this.baseUrl}/individual/audit/plans/plan/individual`;
      return this.http.get<any>(url);
    }

    public getAllindividualAuditPlans(srNo, fy): Observable<any> {
      const url: string = `${this.baseUrl}/individual/audit/plans/plan/${srNo}/${fy}/individual`;
      return this.http.get<any>(url);
    }

    public getAuditeeDD(aeid): Observable<any> {
      // const url: string = `${this.baseUrl}/individual/audit/plans/plan/individual/auditee`;
      const url: string = `${this.usrMgmntUrl}/users/role/auditee/?auditableEntitiesAsCSV=${aeid}`;
      return this.http.get<any>(url);
    }

    public getReviewBy(): Observable<any> {
      // const url: string = `${this.baseUrl}/individual/audit/plans/plan/individual/reviewer`;
      const url: string = `${this.usrMgmntUrl}/users/role/checker`;
      return this.http.get<any>(url);
    }

    public getCoverageWithIAP(srNo): Observable<any> {
      const url: string = `${this.baseUrl}/individual/audit/plans/plan/${srNo}`;
      return this.http.get<any>(url);
    }

    public createIndividualAuditPlan(data): Observable<any> {
      let url=`${this.baseUrl}/individual/audit/plans/plan`;
      return this.http.post<any>(url,data);
    }

      // pdf service start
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
        })
       // finalize(() => this.loadingService.hide())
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
        })
       // finalize(() => this.loadingService.hide())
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
        })
       // finalize(() => this.loadingService.hide())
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
        })
       // finalize(() => this.loadingService.hide())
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
        })
       // finalize(() => this.loadingService.hide())
      );
  }
  // pdf service end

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
      })
     // finalize(() => this.loadingService.hide())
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
      })
     // finalize(() => this.loadingService.hide())
    );
  }

  public savePlanningMemorandum(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/save`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      })
     // finalize(() => this.loadingService.hide())
    );
  }

  public savePlanningMemorandumMileStones(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/savemilestones`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      })
     // finalize(() => this.loadingService.hide())
    );
  }

  public saveKickOffMeeting(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/save/kickoff/initiateMeeting`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      })
     // finalize(() => this.loadingService.hide())
    );
  }

  public saveKickOffMomAttendees(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/save/kickoff/attendees`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      })
     // finalize(() => this.loadingService.hide())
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
      })
     // finalize(() => this.loadingService.hide())
    );
  }

  public getKickOffAttendees(meetingId: number): Observable<any[]> {
    //this.loadingService.show();
    const url = `${this.localBaseUrl}/api/audit/get/kickoff/attendees`;
    const params = new HttpParams().set('meetingId', meetingId);
    return this.http.get<any[]>(url, { params }).pipe(
      map((response) => {
        return response;
      })
     // finalize(() => this.loadingService.hide())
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
      })
     // finalize(() => this.loadingService.hide())
    );
  }

  public saveActionPlan(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/save/actionplan`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      })
     // finalize(() => this.loadingService.hide())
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
      })
     // finalize(() => this.loadingService.hide())
    );
  }

  public saveLorData(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/save/lor`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      })
     // finalize(() => this.loadingService.hide())
    );
  }

  public savePuDocument(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/save/pu/document`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      })
     // finalize(() => this.loadingService.hide())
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
      })
     // finalize(() => this.loadingService.hide())
    );
  }

  public savePuProcess(data): Observable<any> {
    //this.loadingService.show();
    const url: string = `${this.localBaseUrl}/api/audit/save/pu/process`;
    return this.http.post<any>(url, data).pipe(
      map((response) => {
        return response;
      })
     // finalize(() => this.loadingService.hide())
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
      })
     // finalize(() => this.loadingService.hide())
    );
  }
    public getAuditTeam(srNo): Observable<any> {
      const url: string = `${this.baseUrl}/individual/audit/plans/plan/${srNo}/auditTeam`;
      return this.http.get<any>(url);
    }

    public getMileStone(id): Observable<any> {
      const url: string = `${this.baseUrl}/individual/audit/plans/plan/${id}/milestone`;
      return this.http.get<any>(url);
    }

    public saveMileStone(data):Observable<any>{
      let url=`${this.baseUrl}/individual/audit/plans/plan/milestone`;
      return this.http.post<any>(url,data);
    }

    public saveAuditTeam(data):Observable<any>{
      let url=`${this.baseUrl}/individual/audit/plans/plan/auditTeam`;
      return this.http.post<any>(url,data);
    }

    public inactiveIAP(remarksObj) {
      const url: string = `${this.baseUrl}/individual/audit/plans/plan/deactivate`;
      return this.http.put(url, remarksObj);
    }

    public activeIAP(remarksObj) {
      const url: string = `${this.baseUrl}/individual/audit/plans/plan/activate`;
      return this.http.put(url, remarksObj);
    }

    public getAssignedRoles(srNo): Observable<any> {
      const url: string = `${this.baseUrl}/individual/audit/plans/plan/${srNo}/Team`;
      return this.http.get<any>(url);
    }
public getTabStatus(srNo):Observable<any>{
    const url: string = `${this.baseUrl}/master/audit/plans/plan/${srNo}/tab/status`;
      return this.http.get<any>(url);
}
  }
