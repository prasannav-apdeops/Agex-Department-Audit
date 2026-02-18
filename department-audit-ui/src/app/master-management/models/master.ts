export class RiskDetail {
    id:any
    riskCategoryId: string;
    riskCategoryName: string;
    riskCategoryDescription: string;
    status: string;
    description: string;
    createdBy: string;
    modifiedBy: string;
    createdAt: string;
    modifiedAt: any;
    isRemaks: boolean;
    activeFlag: string
}

export class ControlType {
    id:any
    controlTypeId: string;
    controlTypeName: string;
    controlTypeDescription: string;
    status: string;
    description: string;
    createdBy: string;
    modifiedBy: string;
    createdAt: string;
    modifiedAt: any;
    isRemaks: boolean;
    activeFlag: string
}

export class OrganizationMapping {
    orgMappingUniqueId: string;
    orgMappingId: number;
    dgLevel: string;
    dgOfficeLevel: string;
    sectorLevel: string;
    deptLevel: string;
    sectionLevel: string;
    unitLevel: string;
    isRemaks: boolean;
    activeFlag: string
    createdBy: string
}

export class AuditorProfile {
    id: any;
    auditorName: string;
    designation: string;
    yearsOfExperience: string;
    auditorEmail:string;
    professionQualification: string;
    functionAndSpecialization: string;
    comments: string;
    active: string;   
  isRemaks: boolean;
}

export class RishClassification {
    id:any
    riskClassificationId: string;
    riskClassificationName: string;
    riskClassificationDescription: string;
    status: string;
    description: string;
    createdBy: string;
    modifiedBy: string;
    createdAt: string;
    modifiedAt: any;
    isRemaks: boolean;
    activeFlag: string
}
