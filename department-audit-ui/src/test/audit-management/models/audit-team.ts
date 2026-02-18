export class AuditTeam{
    srNo: string;
    auditorId: number;
    auditorSrNo: number;
    auditorName: string;
    designation: string;
    experience: string;
    engagementRole: string;
    roleAssigned: string;
    qualification: string;
    specialization: string;
    individualAuditPlanSrNo: number;
    isEdited: boolean;
    individualAuditPlan: {
      srNo: number
    }
}