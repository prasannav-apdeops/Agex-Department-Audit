export class Kri{
    kriId: number;
    kriName: string;
    kriDesc: string;
    natureOfKri: string;
    riskIndicatorType: string;
    enterpriseKi: string;
    kriApprStatus: string;
    kriCreationDate: string;
    kriCreatedBy: string;
    kriUpdateDate: string;
    kriLastUpdatedBy: string;
    deleteFlag: string;
    kriUniqueId:any;
    isRemarks: boolean;
    isRemaks:boolean;
    activeFlag:string
}

export class ViewKri{
    kriId: string;
    kriUniqueId:any;
    kriName: string;
    kriDesc: string;
    buninessLineOne: string;
    kriApprStatus: string;
    currentLevel: number;
    warningLevel: number;
    escalationLevel: number;
    reviewFrequency: string;
    financialPeriod: string;
    financialYear: string;
    createdDate: string;
    modifiedDate:string;
    threshold: string;
    colorCode: string;
    frequency: string;
    riskIndicatorType: string;
    natureOfKri: string;
    department:string;
    owner:string;
   
    departmentName:string;
    riskOwner:string;
    riskCategory:string;
    kriValue:string;
    searchColor:string;
    frequencyName:string;
}

export class DeleteKRI{
    kriId: any;
}

export class RiskKriMaping{
    kriId: number;
    kriUniqueId:any;
    kriRiskMapId: string;
    riskRegId: string;
    mappingFlag: string;
    natureOfKri: string;
    riskId:string;
}