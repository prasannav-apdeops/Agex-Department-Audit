import { UserGroup } from '../models/user-group';

export class User {
    userId: string;
    userNameFirst: string;
    userNameLast: string;
    organizationCode: string;
    organizationName: string;
    departmentCode: string;
    department: string;
    location: string;
    region: string;
    zone: string;
    userName: string;
    accountActive: string;
    branchCode: string;
    branchName: string;
    email: string;
    phoneNumber: string;
    password: string;
    cnfgUserGroup: UserGroup;
    accountDeleted: string;
    createdDate: string;
    modifiedDate: string;
    managerId: string;
    userLevel: string;
    grade: string;
    status: string;

}

export class UserManagement {
    userId: string;
    userName: string;
    password: string;
    accountActive: string;
    accountDeleted: string;
    email:string;
    phoneNumber: string;
    grade: string;
    userLevel: string;
    userFirstName: string;
    userLastName: string;
    organizationName:string;
    department: string;
    organizationCode:string;
    departmentCode: string;
    cnfgUserGroup:any;
    managerId:string;
    createdDate: string;
    modifiedDate: string;
    userNameFirst: string;
    userNameLast: any;
    branchCode: string;
    branchName: string;
    location: string;
    region: string;
    zone: string;
    departmentName:string;
    status:string
}