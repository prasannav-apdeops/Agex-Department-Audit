import { Component, Input } from '@angular/core';
import { AuditReportService } from '../../service/audit-report.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { JwtHelperService } from '@auth0/angular-jwt';

@Component({
  selector: 'grc-fill-survey',
  templateUrl: './fill-survey.component.html',
  styleUrls: ['./fill-survey.component.scss']
})
export class FillSurveyComponent {

  surveyDetails: any;
  groupedQuestions: any[] = [];
  groupedQuestions111: any;
  remarks = "NA";
  auditeeDetailsId: any;
  scores = [1, 2, 3, 4, 5];
  isReadOnly = false;
  backendAverage: number | null = null;

  maxGridWidth: string;
  roleAuditee: boolean;
  roleMaker: boolean;

  constructor(
    private auditReportService: AuditReportService,
    private notification: EwsNotificationService
  ) {
    this.surveyDetails = this.auditReportService.surveyInfo;
    // this.isReadOnly = this.surveyDetails.status === 'SUBMITTED';
    // this.isReadOnly = ((this.roleMaker) && (this.surveyDetails.status === 'SUBMITTED'));
    
  }

  ngOnInit(): void {
    this.checkAuditee();
    this.loadSurvey();
    if (this.roleAuditee) {
      this.isReadOnly = this.surveyDetails.status === 'SUBMITTED';
    } else {
      this.isReadOnly = true;
    }
  }

  loadSurvey() {
    this.auditReportService.getSurveyFilldedData(this.surveyDetails)
      .subscribe((res: any) => {

    //    let res = {
    //     "auditeeDetailsId": 6,
    //     "average": 4.5,
    //     "responses": [
    //         {
    //             "auditeeResponseId": 91,
    //             "question": "Adequate advance notification was provided before the commencement of the audit.",
    //             "response": "19",
    //             "section": "Audit Planning"
    //         },
    //         {
    //             "auditeeResponseId": 92,
    //             "question": "Audit objectives and scope were appropriate and clearly communicated.",
    //             "response": "20",
    //             "section": "Audit Planning"
    //         },
    //         {
    //             "auditeeResponseId": 93,
    //             "question": "The Internal Auditors' requests for information and their requirements (supporting documents, required reports, etc.) were reasonable.",
    //             "response": "21",
    //             "section": "Fieldwork"
    //         },
    //         {
    //             "auditeeResponseId": 94,
    //             "question": "The disruption of daily activities was minimized as much as possible during the audit.",
    //             "section": "Fieldwork"
    //         },
    //         {
    //             "auditeeResponseId": 95,
    //             "question": "My business concerns and perspective were adequately considered during the audit.",
    //             "section": "Fieldwork"
    //         },
    //         {
    //             "auditeeResponseId": 96,
    //             "question": "Communication of audit results and status to me during the audit was timely and adequate.",
    //             "section": "Fieldwork"
    //         },
    //         {
    //             "auditeeResponseId": 97,
    //             "question": "The Internal Audit Team demonstrated technical proficiency in audit areas and good overall knowledge of operations of the Company.",
    //             "section": "Fieldwork"
    //         },
    //         {
    //             "auditeeResponseId": 98,
    //             "question": "The Internal Audit Team demonstrated courtesy, professionalism, constructive, and a positive approach.",
    //             "section": "Fieldwork"
    //         },
    //         {
    //             "auditeeResponseId": 99,
    //             "question": "Audit findings were accurate, fair, and meaningful.",
    //             "section": "Audit Reporting"
    //         },
    //         {
    //             "auditeeResponseId": 100,
    //             "question": "Audit recommendations were practical and actionable.",
    //             "section": "Audit Reporting"
    //         },
    //         {
    //             "auditeeResponseId": 101,
    //             "question": "Audit Report was easily understood, organized and well written.",
    //             "section": "Audit Reporting"
    //         },
    //         {
    //             "auditeeResponseId": 102,
    //             "question": "Audit, including report issuance, was completed in a reasonable time.",
    //             "section": "Audit Reporting"
    //         },
    //         {
    //             "auditeeResponseId": 103,
    //             "question": "The Internal Auditors were responsive and provided adequate information and feedback on emerging issues during the audit.",
    //             "section": "Other Parameters"
    //         },
    //         {
    //             "auditeeResponseId": 104,
    //             "question": "The Internal Auditors respected the value and ownership of information received and did not disclose information without appropriate authority unless there was a legal or professional obligation to do so.",
    //             "section": "Other Parameters"
    //         },
    //         {
    //             "auditeeResponseId": 105,
    //             "question": "The Internal Auditors  (including any Consultants) demonstrated appropriate knowledge of the area being reviewed and sought clarifications where needed.",
    //             "section": "Other Parameters"
    //         },
    //         {
    //             "auditeeResponseId": 106,
    //             "question": "The Internal Auditors demonstrated high level of integrity.",
    //             "section": "Other Parameters"
    //         },
    //         {
    //             "auditeeResponseId": 107,
    //             "question": "The Internal Auditors were open to suggestions / inputs (particularly when addressing unique issues or practices).",
    //             "section": "Other Parameters"
    //         },
    //         {
    //             "auditeeResponseId": 108,
    //             "question": "Overall, the audit added value to your area.",
    //             "section": "Value Addition"
    //         }
    //     ]
    // }

      // CASE: returned average exists (already submitted)
      // if (res.average != null) {
      //   this.backendAverage = res.average;   // backend raw average
      // } else {
      //   this.backendAverage = null;          // fresh survey
      // }

        const responses = res?.result?.responses ?? [];
        this.auditeeDetailsId = res?.result?.auditeeDetailsId;
        this.remarks = res?.result?.remarks;
        const groupMap: any = {};

        responses.forEach(item => {
          if (!groupMap[item.section]) {
            groupMap[item.section] = [];
          }
          groupMap[item.section].push({
            auditeeResponseId: item.auditeeResponseId,
            description: item.question,
            rating: item.response ? Number(item.response) : null,
            showError: false
          });
        });

        this.groupedQuestions = Object.keys(groupMap).map(section => ({
          section,
          items: groupMap[section]
        }));

        if (this.roleAuditee) {
          this.isReadOnly = this.surveyDetails.status === 'SUBMITTED';
        } else {
          this.isReadOnly = true;
        }
      });
  }

  onRatingChange(question: any, value: number) {
    if (this.isReadOnly) return;
    question.rating = value;
    question.showError = false;
  }

  checkAuditee(){
      let helper = new JwtHelperService();
      let token = sessionStorage.getItem('oauth-access-token');
      const tokenPayload = helper.decodeToken(token);
      let roles = tokenPayload.authorities;
      if(roles.includes('ROLE_RCM_R_AUDITEE_ERM')){
        this.roleAuditee=true;
      }
      if(roles.includes("ROLE_RCM_W_MAKER_ERM")){
        this.roleMaker=true;
      }
  }

  get averagePercentage(): number {

    // // CASE 1: already submitted → use backend average only
    // if (this.backendAverage != null) {
    //   return this.backendAverage * 0.2 * 100;
    // }

    // CASE 2: fresh survey → calculate
    const allItems: any[] = [];

    this.groupedQuestions.forEach(g => {
      g.items.forEach((q: any) => allItems.push(q));
    });

    const totalQuestions = allItems.length;
    if (totalQuestions === 0) return 0;

    const sum = allItems.reduce((total, q) => total + (q.rating || 0), 0);

    const avg = sum / totalQuestions;
    const finalValue = avg * 0.2 * 100;
    return Math.round(finalValue);
  }

  onSubmit() {
    if (this.isReadOnly) {
      this.notification.showErrorNotification("Survey already submitted.");
      return;
    }

    let hasError = false;

    // Validation
    this.groupedQuestions.forEach(section =>
      section.items.forEach(q => {
        if (!q.rating) {
          q.showError = true;
          hasError = true;
        }
      })
    );

    if (hasError) {
      this.notification.showErrorNotification("Please answer all questions.");
      return;
    }

    // Build responses[]
    const responsesPayload: any[] = [];

    this.groupedQuestions.forEach(group => {
      group.items.forEach(q => {
        responsesPayload.push({
          auditeeResponseId: q.auditeeResponseId,
          response: String(q.rating)  // ALWAYS string per backend contract
        });
      });
    });

    // Final request body
    const payload = {
      auditeeDetailsId: this.auditeeDetailsId,
      average: this.averagePercentage,
      remarks: this.remarks,
      auditeeId: this.surveyDetails.auditeeId,
      individualAuditPlanSrno: this.surveyDetails.individualAuditPlanSrno,
      responses: responsesPayload
    };

    console.log("FINAL SUBMIT PAYLOAD: ", payload);
    
    this.auditReportService.submitSurvey(payload).subscribe((res) => {
      this.isReadOnly = true;
      this.notification.showNotification('Survey submitted successfully');
    }, err => {
      this.notification.showErrorNotification('Unable to submit the Survey');
    })
  }


  
}
