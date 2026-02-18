import {CnfgMenu} from './cnfg-menu';

export class UserGroup {
    createdDate: string;
    modifiedDate: any;
    groupId: string;
    groupName: string;
    groupDesc: string;
    landingPage: string;
    createdBy: string;
    cnfgMenu:CnfgMenu[];
    isActiveSwitch:boolean
}