export class IndividualAuditPlan{
    srNo: string;
    masterAuditPlanSrNo: number;
    masterAuditPlanId: string;
    individualAuditPlanId: string;
    desc: string;
    fy: string;
    financialPeriod: string;
    status: string;
    fromDate: Date;
    toDate: Date;
    objective: string;
    scope: string;
    rationale: string;
    aeid: string;
    active: string;
    individualAuditee: string;
    individualReviewer: string;
    stageWiseBreakUpSrNo: string;
    stageWiseBreakUp: {
        srNo: any;
    }
}