export class CnfgMenu {
    access: string;
    menuId: string;
    menuName: string;
    roleName: string;
    subMenuName: string;

    /**below properties are created for front end convinience**/
    hasReadAccess:boolean;
    hasWriteAccess:boolean;
    selected:boolean;
}