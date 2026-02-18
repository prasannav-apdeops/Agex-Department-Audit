export class MapCategory {
    riskCategory: string;
    riskSubCategory: string;
    department: string;
    owner: string;    
    deleteFlag: string;
    activeFlag: string;
    createdDate: string;
    kriId: string;
    kriUniqueId: string;
    createdBy:string;
    modifiedBy:string;
    modifiedDate:string;
    organization: string;
}

export class ThresholdDefinition {
    thresholdDefId: number;
    dataCollection: string;
    threshold: string;
    measurementDesc: string;
    measuringScale: string;
    warningLevel: string;
    escalationLevel: string;
    createdDate: string;
    createdBy: string;
    modifiedDate: string;
    modifiedBy: string;
    deleteFlag:boolean;
    activeFlag:boolean;
    kriId: string;
    kriUniqueId:any;
}
   
