export class CreateRiskAssessmentControlDetails {
    itriskId: number;
    itriskUniqueId: string;
    financialYear: string;
    financialPeriod: string;
    organization: string;
    dapartment: string;
    riskOwner: string;
    riskCategory: string;
    riskSubCategory: string;
    createdBy: string;
    modifiedBy: string;
    createdDate: string;
    modifiedDate: string;
    activeFlag: string;
    deleteFlag: string;
    riskOpportunityDesc:string;
    approvalLevel:any;
    analysisClassificationFlag:string;
    containmentFlag:string;
    quantificationFlag:string;
    approvalInitStatus:string;
    riskItem:string;
}

export class RiskQuantification {
    itriskId: number;
    likelihoodScore: string;
    impactScore: string;
    riskScore: string;
    inherentRiskLevel: string;
    residualRiskLevel: string;
    riskConsiquences: string;
    riskOwner: string;
    quantificationFlag: string;
    quantificationStatus: string;
    mappingId: any;
    activeFlag: string;
    createdBy: string;
    createdDate: string;
    modifiedDate: string;
    deleteFlag: string;
    quantificationId: string;
    riskAppetite: string;
    inherentRiskClass: string;
}

export class RiskContainment {
    itriskId: number;
    contingencyPlan: string;
    riskStatus: string;
    assessmentFrequency: string;
    assessmentCompletedOn: any;
    nextAssessment: any;
    remarks: string;
    statusId: number;
    modifiedBy: string;
    activeFlag: string;
    deleteFlag: string;
    riskStatusFlag: string;
    mappingId: string;
    contingencyPlansDeadline: string;
    contingencyPlanStatus: string;
    periodicAssessmentFlag:any;
}



export class RiskInformationDetails {
    itriskId: any;
    itriskUniqueId: string;
    financialYear: string;
    financialPeriod: string;
    organization: string;
    dapartment: string;
    riskOwner: string;
    riskCategory: string;
    riskSubCategory: string;
    createdBy: string;
    modifiedBy: string;
    createdDate: string;
    modifiedDate: string;
    activeFlag: string;
    deleteFlag: string;
    riskOpportunityDesc:string;
    approvalLevel:any;
    analysisClassificationFlag:string;
    containmentFlag:string;
    quantificationFlag:string;
    approvalInitStatus:string;
    riskItem:string;
}


export class RiskAnalysisAndClassification {
    riskAnalysisClassificationId: number;
    itriskId: number;
    riskMitigation: string;
    residualRiskRating: string;
    riskControlEffectiveness:string;
    responseToResidualRisk: string;
    additonalControlRequired: string;
    deadlineForImplementation: string;
    controlTestingEffectiveness: any;
    createdBy: string;
    createdDate: string;
    modifiedDate: string;
    activeFlag: string;
    deleteFlag: string;
    mappingId: number;
    residualRiskClass:string;
}

export class RcsaReportsComponent {
    financialYear:string;
    financialPeriod:string;
    organization:string;
    department:string;
    riskOwner:string;
    riskCategory:string;
    riskSubCategory:string;
    riskItem:string;
}