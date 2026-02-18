import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";

@Injectable({
  providedIn: "root",
})
export class DepartmentApproveAuditPlanService {
  public baseUrl = environment.masterManagementURL;
  public devBaseUrl = "http://192.168.0.160:8280/grc/agex";
  public localBaseUrl = "http://localhost:9014";
  // public localBaseUrl = environment.auditDeclarationUrl;

  constructor(
   
  ) {}


}
