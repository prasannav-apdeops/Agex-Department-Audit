export class Risk{
    riskId: any;
    riskUniqueId: string;
    financialYear: string;
    financialPeriod: string;
    organization: string;
    department: string;
    riskOwner: string;
    riskDesc: string;
    riskCategory: string;
    riskSubCategory: string;
    reason: string;
    source: string;
}

export class DeleteRisk{
    riskId: any;
}

export class Control{
    controlId: any;
    controlUniqueId: string;
    financialYear: string;
    financialPeriod: string;
    organization: string;
    department: string;
    partiesResponsible: string;
    mitigationControl: string;
    preferenceYear: string;
    riskSubCategory: string;
    reason: string;
    source: string;
}
export class DeleteConrtol{
    controlId: any;
}