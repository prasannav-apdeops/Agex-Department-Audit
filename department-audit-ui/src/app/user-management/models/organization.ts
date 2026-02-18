export class Organization {
    organizationName: string;
    addressOne: string;
    addressTwo: string;
    addressThree: string;
    orgCity: string;
    orgState: string;
    orgCountry: string;
    orgZipCode: string;
    organizationId: any;
    activeFlag: any;
}

export class Department {
    departmentId: any;
    activeFlag: any;
    departmentName: string;
}

export class DepartmentMapping {
    departmentId: any;
    departmentName: string;
    organizationId: any;
    organizationName: string;
    subsidiaryId: any;
    subsidiaryName: any;
    orgDepartmentId: any;
}

export class Subsidiary {
    subsidiaryId: any;
    subsidiaryName: string;
    organizationId: string;
    organizationName: string;
    addressOne: string;
    addressTwo: string;
    addressThree: string;
    subsidiaryCity: string;
    subsidiaryState: string;
    subsidiaryCountry: string;
    subsidiaryZipCode: string;
}

export class WorkflowMapping {
    organizationId: any;
    organizationName: any;
    subsidiaryId: any;
    subsidiaryName: any;
    departmentId: any;
    departmentName: any;
    checkerId: any;
    checkerName: any;
    approverId: any;
    approverName: any;
    reviewerId: any;
    reviewerName: any;
    orgDeptWorkflowId: any;
}


export class FindObj {
    organizationId: any;
    subsidiaryId: any;
}

export class Deletesubsidiry {
    subsidiaryId: string;
}
export class LocationMaster {
    locationId: any;
    activeFlag: any;
    locationName: string;
    status: any;
    countryId: any;
    countryName: any;
    remarks: any;
}

export class CountryMaster {
    countryId: any;
    activeFlag: any;
    countryName: string;
    status: any;
    organizationId: any;
    organizationName: any;
    remarks: any;
    locationId: any;
    locationName: any;
}

