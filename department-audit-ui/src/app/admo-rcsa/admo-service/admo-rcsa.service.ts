import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, forkJoin, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TranslateService } from '@ngx-translate/core';
import { AdmoRiskAssessmentCreateDetails } from '../admo-modal/admo-risk-assessment-control';
@Injectable({
  providedIn: 'root'
})
export class AdmoRCSAService {
  public masterManagementURL = environment.masterManagementURL;
  public baseUrl = environment.userManagementUrl;
  public admoRisk = environment.admoRisk;
  public inherentRiskCreateDetails = new BehaviorSubject<any>(null);
  public inherentRiskFormCancel = new BehaviorSubject<any>(false);
  public ResidualRiskFormCancel = new BehaviorSubject<any>(false);
  public admoRiskAssessmentCreateDetails: AdmoRiskAssessmentCreateDetails;
  public riskDetailsSummary = new BehaviorSubject<any>(null);
  public activityObjectiveRefresh = new BehaviorSubject<any>(false);
  public workFlowDetailsLog = new BehaviorSubject<any>(false);
  public actionMapDialog = new BehaviorSubject<any>(false);

  constructor(private http: HttpClient, private translate: TranslateService) { }

  public auitableEntityGetAll(): Observable<any> {
    return this.http.get(`${this.masterManagementURL}/mdm/om/find/all/entity`);
  }

  public getAllUsers(): Observable<any> {
    return this.http.get(`${this.baseUrl}/users/user/view`);
  }


  public createRiskAssessmentControl(createJson: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/risk/assessments/new`, createJson);
  }

  public findAllRiskAssessment(): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/risk/assessments/find/all`, null);
  }


  public deleteRiskAssessment(deleteJson: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/risk/assessments/delete`, deleteJson);
  }


  public createActivityNew(assessmentRiskId: any, acivityJson): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/risk/activity/${assessmentRiskId}/new`, acivityJson);
  }

  public updateActivityNew(assessmentRiskId: any, activityJson: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/risk/activity/${assessmentRiskId}/modify/${activityJson.aeActivityId}`, activityJson);
  }
  public deleteActivity(assessmentRiskId: any, activityJson: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/risk/activity/${assessmentRiskId}/delete`, activityJson);
  }
  public getFindAllActivity(assessmentRiskId: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/risk/activity/${assessmentRiskId}/find/all`, null);
  }


  public createObjectiveNew(assessmentRiskId: any, objectiveJson: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/risk/objective/${assessmentRiskId}/new`, objectiveJson);
  }

  public updateObjectiveNew(assessmentRiskId: any, objectiveJson: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/risk/objective/${assessmentRiskId}/modify/${objectiveJson.aeObjectiveId}`, objectiveJson);
  }
  public deleteObjective(assessmentRiskId: any, objectiveJson: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/risk/objective/${assessmentRiskId}/delete`, objectiveJson);
  }
  public getFindAllObjective(assessmentRiskId: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/risk/objective/${assessmentRiskId}/find/all`, null);
  }

  public submitForAssessment(assessmentRiskJSON: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/risk/assessments/submit`, assessmentRiskJSON);
  }

  // Perform Risk Assessment
  public getAllRiskDetails(assessmentRiskId: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/risk/detail/${assessmentRiskId}/find/all`, null);
  }

  public createRiskDetail(assessmentRiskId: any, acivityJson): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/risk/detail/${assessmentRiskId}/new`, acivityJson);
  }

  public updateRiskNew(assessmentRiskId: any, activityJson: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/risk/detail/${assessmentRiskId}/modify/${activityJson.aeRiskDetailId}`, activityJson);
  }

  public deleteRiskDetail(assessmentRiskId: any, activityJson: any): Observable<any> {
    console.log('assessmentRiskId', assessmentRiskId)
    return this.http.put(`${this.admoRisk}/rcsa/risk/detail/${assessmentRiskId}/inactive`, activityJson);
  }



  public saveInherentRisk(assessmentRiskId: any, json: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/inherentrisk/${assessmentRiskId}/new/${json.aeRiskDetailId}`, json);
  }

  public updateInherentRisk(assessmentRiskId: any, aeInherentId: any, json: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/inherentrisk/${assessmentRiskId}/modify/${aeInherentId}`, json);
  }


  public findByInherentRisk(assessmentRiskId: any, aeInherentId: any): Observable<any> {
    return this.http.get(`${this.admoRisk}/rcsa/inherentrisk/${assessmentRiskId}/find/${aeInherentId}`);
  }

  public getAllcontrolType(): Observable<any> {
    return this.http.post(`${this.masterManagementURL}/mdm/control/find/all`, null);
  }


  public saveResidualRisk(assessmentRiskId: any, json: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/residualrisk/${assessmentRiskId}/new/${json.aeRiskDetailId}`, json);
  }

  public updateResidualRisk(assessmentRiskId: any, aeResidualId: any, json: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/residualrisk/${assessmentRiskId}/modify/${aeResidualId}`, json);
  }
  public findByResidualRisk(assessmentRiskId: any, aeInherentId: any): Observable<any> {
    return this.http.get(`${this.admoRisk}/rcsa/residualrisk/${assessmentRiskId}/find/${aeInherentId}`);
  }


  // Workflow
  public workFlowIAManager(IAManagerJson: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/workflow/submit`, IAManagerJson);
  }

  public workFlowIAManagerApproval(IAManagerJson: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/workflow/approval/review`, IAManagerJson);
  }
  public existingControls(assessmentJson: any, existingJson: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/risk/detail/${assessmentJson?.assessmentId}/find/${assessmentJson?.aeRiskDetailId}/existingControls/new`, existingJson);
  }


  public getFindAllActionplan(assessmentRiskId: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/actionplan/${assessmentRiskId}/find/all`, null);
  }
  public createActionPlanNew(assessmentRiskId: any, actionPlanJson: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/actionplan/${assessmentRiskId}/new`, actionPlanJson);
  }

  public deleteActionPlan(assessmentRiskId: any, activityJson: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/actionplan/${assessmentRiskId}/inactive`, activityJson);
  }
  public updateActionPlan(assessmentRiskId: any, actionPlanJson: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/actionplan/${assessmentRiskId}/modify/${actionPlanJson.aeActionId}`, actionPlanJson);
  }

  public allWorkFlowHistory(workflowData: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/workflow/history`, workflowData);
  }
  public updateActionPlanTracker(assessmentRiskId: any, actionPlanJson: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/actionplan/${assessmentRiskId}/tracker/${actionPlanJson.aeActionId}`, actionPlanJson);
  }

  public actionPlanTrackerSubmit(assessmentRiskId: any, actionPlanJson: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/actionplan/${assessmentRiskId}/submit-tracker`, actionPlanJson);
  }


  public approvalSummaryActivity(assessmentId: any): Observable<any> {
    return this.http.get(`${this.admoRisk}/rcsa/summary/${assessmentId}/summary/activity`);
  }
  public approvalSummaryObecjtive(assessmentId: any): Observable<any> {
    return this.http.get(`${this.admoRisk}/rcsa/summary/${assessmentId}/summary/objective`);
  }
  public approvalImpactScore(assessmentId: any): Observable<any> {
    return this.http.get(`${this.admoRisk}/rcsa/summary/impact-scores/${assessmentId}`);
  }
  public approvalResidualScores(assessmentId: any): Observable<any> {
    return this.http.get(`${this.admoRisk}/rcsa/summary/residual-scores/${assessmentId}`);
  }
  public approvalRiskType(assessmentId: any): Observable<any> {
    return this.http.get(`${this.admoRisk}/rcsa/summary/risktype-scores/${assessmentId}`);
  }

  public approvalAllSummaries(assessmentId: any): Observable<any> {
    return this.http.get(`${this.admoRisk}/rcsa/summary/assessment/${assessmentId}/summary`);
  }

  public existingControlsUpdate(assessmentJson: any, existingJson: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/risk/detail/${assessmentJson?.assessmentId}/find/${assessmentJson?.aeRiskDetailId}/existingControls/modify`, existingJson);
  }
  public filterInherentMapListAdmo(finalJson: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/dashboard/inherent/list`, finalJson);
  }

  public filterResidualMapListAdmo(finalJson: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/dashboard/residual/list`, finalJson);
  }

  public admoDeactivateFlowReviewRCSA(finalJson: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/workflow/deactivate`, finalJson);
  }


  public admoDeactivateFlowPermformRCSA(deleteJson: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/risk/assessments/deactivate`, deleteJson);
  }

  public createActionPlanMapping(riskAssessmentId: any, actionId: any, finalJson: any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/actionplan/${riskAssessmentId}/${actionId}/map-risk-detail`, finalJson);
  }

  public getMappedRisk(mappingId: any): Observable<any> {
    return this.http.get(`${this.admoRisk}/rcsa/actionplan/mapping/find/${mappingId}`);
  }

  public getActionHistory(assessmentid: any, actionplanId: any): Observable<any> {
    return this.http.get(`${this.admoRisk}/rcsa/actionplan/${assessmentid}/history/find/${actionplanId}`);
  }

  public submitActionPlan(assessmentid: any, finalJson: any): Observable<any> {
    return this.http.put(`${this.admoRisk}/rcsa/actionplan/${assessmentid}/submit`, finalJson);
  }


  // Reports Module
   public getAllRisks(): Observable<any> {
    return this.http.post(`${this.masterManagementURL}/mdm/risk/find/all`, null);
  }
   public getAllOrgMapping(): Observable<any> {
    return this.http.get(`${this.masterManagementURL}/mdm/om/find/all`);
  }

    public getRCSAReportsAssessment(json:any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/reports/assessment/pending/list`,json);
  }
   public getRCSAReportActionPlan(json:any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/reports/actionplan/pending/list`,json);
  }
   public getRCSAReportRiskDetails(json:any): Observable<any> {
    return this.http.post(`${this.admoRisk}/rcsa/reports/risk/register/list`,json);
  }
}
