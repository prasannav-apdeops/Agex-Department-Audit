import {
  Component,
  HostListener,
  OnInit,
  ViewChildren,
  QueryList,
} from "@angular/core";
import { EwsNotificationService } from "src/app/services/ews-notification.service";
import { RiskAddInfoService } from "./service/risk-add-info.service";
import { finalize } from "rxjs/operators";
import { ActivatedRoute, Router } from "@angular/router";
import { TooltipDirective } from "@progress/kendo-angular-tooltip";
import { forkJoin } from "rxjs";
import { Location } from "@angular/common";

@Component({
  selector: "risk-add-info",
  templateUrl: "./risk-add-info.component.html",
  styleUrls: ["./risk-add-info.component.scss"],
})
export class RiskAddInfoComponent implements OnInit {
  isLoading: boolean = false;
  public maxGridWidth: any;
  @ViewChildren(TooltipDirective) tooltips!: QueryList<TooltipDirective>;
  activeTooltipKey: "impact" | "likelihood" | null = null;

  showDynamicTooltip(
    event: MouseEvent,
    key: "impact" | "likelihood",
    tooltip: TooltipDirective,
  ): void {
    event.stopPropagation();
    this.tooltips.forEach((t) => t.hide());
    this.activeTooltipKey = key;
    tooltip.show(event.target as HTMLElement);
  }

  @HostListener("document:click")
  hideTooltip(): void {
    this.activeTooltipKey = null;
    this.tooltips?.forEach((t) => t.hide());
  }

  private formatDate(date: Date | string | null): string {
    if (!date) return "";
    if (typeof date === "string") return date;
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  private parseDate(dateStr: string): Date | null {
    if (!dateStr) return null;
    const [day, month, year] = dateStr.split("/").map(Number);
    return new Date(year, month - 1, day);
  }
  tooltipContentMap: Record<
    string,
    {
      title: string;
      headers: [string, string];
      rows: { label: string; description: string }[];
    }
  > = {
    impact: {
      title: "Impact",
      headers: ["Risk Impact", "Impact Description"],
      rows: [
        {
          label: "Negligible",
          description: "Financial loss to company in less than AED 5,000",
        },
        {
          label: "Low",
          description:
            "Financial loss to company between AED 5,000 to AED 50,000",
        },
        {
          label: "Medium",
          description:
            "Financial loss to company between AED 50,000 to AED 500,000",
        },
        {
          label: "High",
          description:
            "Financial loss to company between AED 500,000 and AED 1 million",
        },
        {
          label: "Extreme",
          description: "Financial loss to company in excess of AED 1 million",
        },
      ],
    },
    likelihood: {
      title: "Likelihood",
      headers: ["Likelihood", "Likelihood Description"],
      rows: [
        { label: "Almost Certain", description: ">90% chance of occurrence" },
        { label: "Likely", description: ">65% to <=90% chance of occurrence" },
        {
          label: "Reasonably Possible",
          description: ">35% to <=65% chance of occurrence",
        },
        { label: "Unlikely", description: ">5% to <=35% chance of occurrence" },
        {
          label: "Remote",
          description: "<=5% chance of occurrence",
        },
      ],
    },
  };

  riskHeader = [
    { fieldName: "sno", displayName: "S. No.", width: "50" },
    {
      fieldName: "riskAssessmentId",
      displayName: "Risk Assessment ID",
      width: "110",
    },
    { fieldName: "financialYear", displayName: "Financial Year", width: "100" },
    {
      fieldName: "financialPeriod",
      displayName: "Financial Period",
      width: "100",
    },
    { fieldName: "departmentName", displayName: "Department", width: "130" },
    { fieldName: "approverName", displayName: "Approver", width: "100" },
    { fieldName: "status", displayName: "Status", width: "100" },
  ];

  riskDetailHeader = [
    { fieldName: "sno", displayName: "S. No.", width: 80 },
    { fieldName: "riskId", displayName: "Risk ID", width: 180 },
    { fieldName: "mainScopeName", displayName: "Main Scope", width: 180 },
    { fieldName: "subScopeName", displayName: "Sub Scope", width: 200 },
    { fieldName: "riskName", displayName: "Risk Name", width: 200 },
    {
      fieldName: "riskDescription",
      displayName: "Risk Description",
      width: 300,
    },
    { fieldName: "riskCategory", displayName: "Risk Category", width: 150 },
    { fieldName: "riskOwnerName", displayName: "Risk Owner", width: 180 },
    { fieldName: "impactScore", displayName: "Impact Score", width: 120 },
    { fieldName: "impact", displayName: "Impact", width: 120 },
    {
      fieldName: "likelihoodScore",
      displayName: "Likelihood Score",
      width: 120,
    },
    { fieldName: "liklihoodLabel", displayName: "Likelihood", width: 120 },
    {
      fieldName: "inherentRiskScore",
      displayName: "Inherent Risk Score",
      width: 180,
    },
    {
      fieldName: "inherentRiskRating",
      displayName: "Inherent Risk Rating",
      width: 180,
    },
    {
      fieldName: "inherentRemarks",
      displayName: "Inherent Remarks",
      width: 180,
    },
    {
      fieldName: "keyControlLevel",
      displayName: "Key Control Level",
      width: 180,
    },
    {
      fieldName: "keyControlScore",
      displayName: "Key Control Score",
      width: 180,
    },
    {
      fieldName: "keyControls",
      displayName: "Key Controls",
      width: 180,
    },
    {
      fieldName: "residualRiskScore",
      displayName: "Residual Risk Score",
      width: 180,
    },
    {
      fieldName: "residualRiskRating",
      displayName: "Residual Risk Ratings",
      width: 180,
    },
    {
      fieldName: "residualRiskRemarks",
      displayName: "Residual Risk Remarks",
      width: 180,
    },
    {
      fieldName: "contigencyPlan",
      displayName: "Contingency Plan",
      width: 180,
    },
    {
      fieldName: "planOwnerName",
      displayName: "Plan Owner",
      width: 180,
    },
    {
      fieldName: "dueDate",
      displayName: "Due Date",
      width: 180,
    },
    {
      fieldName: "planRemarks",
      displayName: "Plan Remarks",
      width: 180,
    },
    { fieldName: "takeAction", displayName: "Take Actions", width: "100" },
  ];

  inherentRiskHeader = [
    { fieldName: "sno", displayName: "S. No.", width: "50" },
    { fieldName: "riskId", displayName: "Risk ID", width: "180" },
    { fieldName: "mainScopeName", displayName: "Main Scope", width: "100" },
    { fieldName: "subScopeName", displayName: "Sub Scope", width: "100" },
    { fieldName: "riskName", displayName: "Risk Name", width: "150" },
    {
      fieldName: "riskDescription",
      displayName: "Risk Description",
      width: "200",
    },
    { fieldName: "riskCategory", displayName: "Risk Category", width: "100" },
    { fieldName: "riskOwnerName", displayName: "Risk Owner", width: "150" },
    { fieldName: "inherentRisk", displayName: "Inherent Risk", width: "110" },
    {
      fieldName: "residualRisk",
      displayName: "Residual Risk",
      width: "110",
      visibleTabs: [2, 3],
    },
    {
      fieldName: "contingencyPlan",
      displayName: "Contingency Plan",
      width: "110",
      visibleTabs: [3],
    },
    // { fieldName: 'status', displayName: 'Status', width: '180' },
    { fieldName: "takeAction", displayName: "Take Actions", width: "100" },
  ];

  public editingRisk: any = null;
  public userGroup: string = "";
  public userName: string = "";
  public userId: string = "";
  public riskAssessmentId: string = "";
  // public riskId: string = 'AGEX/AUDIT/2026/R1';
  public currentRiskId: string = "";
  public raSno: string = "";
  public riskAssessmentData: any[] = [];
  public riskDetails: any[] = [];
  public inherentRiskDetails: any[] = [];
  public mainScopeOptions: any[] = [];
  public mainScopeRes: any[] = [];
  public subScopeOptions: any[] = [];
  public riskCategoryOptions: any[] = [];
  public riskOwnerOptions: any[] = [];
  public selectedRiskId: string = "";
  public riskDetailsSno: string = "";
  public selectedsNo: string = "";
  public selectedMainScope: any = null;
  public selectedSubScope: any = null;
  public selectedRiskName: string = "";
  public selectedRiskDescription: string = "";
  public selectedRiskCategory: string = "";
  public selectedRiskOwner: any = null;
  public isEdit: boolean = false;
  public isSubmitBtn: boolean = false;
  public viewMode: boolean = false;
  public showInherentRiskDialog: boolean = false;
  public impactOption = [
    { label: "Negligible", value: 1 },
    { label: "Low", value: 2 },
    { label: "Medium", value: 3 },
    { label: "High", value: 4 },
    { label: "Extreme", value: 5 },
  ];
  public likelihoodOption = [
    { label: "Almost Certain", value: 1 },
    { label: "Likely", value: 2 },
    { label: "Reasonably Possible", value: 3 },
    { label: "Unlikely", value: 4 },
    { label: "Remote", value: 5 },
  ];
  public keyControlLevelOption = [
    { label: "Weak", value: 1 },
    { label: "Medium", value: 2 },
    { label: "Strong", value: 3 },
  ];
  public dialogueMode: any = "";
  public dialogueType: any = "";

  newRiskDetails = [
    {
      riskId: "",
      mainScope: "",
      subScope: "",
      riskName: "",
      riskDescription: "",
      riskCategory: "",
      riskOwner: "",
      status: "",
    },
  ];

  //impact values
  public selectedImpact: any = null;
  public selectedLikelihood: any = null;
  public selectedInherentRiskScore: any = null;
  public selectedInherentRiskRating: any = null;
  public selectedInherentRemarks: any = null;
  //residual values
  public selectedResidualKeyControls: any = null;
  public selectedResidualKeyControlsLevel: any = null;
  public selectedKeyControlScore: any = null;
  public selectedResidualRiskRating: any = null;
  public selectedResidualRiskScore: any = null;
  public selectedResidualRemarks: any = null;
  //contingency plan values
  public selectedContingencyPlan: any = null;
  public selectedContingencyPlanRiskOwner: any = null;
  public selectedContingencyPlanDueDate: any = null;
  public selectedContingencyPlanRemarks: any = null;
  selectedTabIndex = 0;
  isCollapsed = false;

  constructor(
    private ewsNotificationService: EwsNotificationService,
    private riskAddInfoService: RiskAddInfoService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private location: Location,
  ) {}

  ngOnInit(): void {
    const userDetails = JSON.parse(
      sessionStorage.getItem("userDetails") || "{}",
    );
    this.userName = userDetails["username"] || "";
    this.userId = userDetails["username"] || "";
    const usg = userDetails["userGroups"] || [];
    if (usg.indexOf("Audit-Maker") >= 0) this.userGroup = "Maker";
    this.userGroup = "Maker";
    this.getScreenSize();
    this.activatedRoute.paramMap.subscribe((params) => {
      this.riskAssessmentId = params.get("assessmentId") || "";
    });
    this.activatedRoute.queryParamMap.subscribe((params) => {
      const type = params.get("type");
      this.viewMode = type === "view";
    });
    if (this.userGroup !== "Maker") this.viewMode = true;
    this.getRiskAssessment();
    const savedIndex = sessionStorage.getItem("selectedRiskTab");
    this.selectedTabIndex = savedIndex !== null ? Number(savedIndex) : 0;
    this.userGroup = "Maker";
    const submitBtn = localStorage.getItem("submitBtn");
    if (submitBtn === "true") {
      this.isSubmitBtn = true;
      localStorage.removeItem("submitBtn");
    }
  }

  showImpactHelp = false;

  toggleImpactHelp(event: Event): void {
    event.stopPropagation();
    this.showImpactHelp = !this.showImpactHelp;
  }

  closeImpactHelp(): void {
    this.showImpactHelp = false;
  }

  @HostListener("window:resize", ["$event"])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 130 + "px";
  }

  onMainScopeChange(selectedMain: any, row: any) {
    if (!selectedMain) return;

    this.subScopeOptions = [];
    this.selectedSubScope = null;
    this.getSubScope(selectedMain.id);
    // const relatedSubScopes = this.mainScopeRes
    //   .filter((x) => x.mainScopeId === selectedMain.id)
    //   .map((x) => ({
    //     name: x.subScope,
    //     id: x.subScopeId,
    //   }));
    // this.selectedSubScope = relatedSubScopes.length
    //   ? relatedSubScopes[0]
    //   : null;
  }

  canEnableSubmit(): boolean {
    // if (this.riskAssessmentData[0]?.status === 'Submitted for Review') {
    //   return false;
    // }
    return (
      Array.isArray(this.inherentRiskDetails) &&
      this.inherentRiskDetails.length > 0 &&
      this.inherentRiskDetails.every(
        (item: any) =>
          Array.isArray(item.residualRisks) && item.residualRisks.length > 0,
        // &&
        // Array.isArray(item.contigencyPlans) &&
        // item.contigencyPlans.length > 0,
      )
    );
  }

  // isScoreCardDisabled(): boolean {
  //   const risk = this.riskAssessmentData?.[0];
  //   if (!risk) return true;
  //   if (risk.status !== "Initiated") return true;
  //   // if (this.viewMode) return true;
  //   return false;
  // }

  // get showScoreCardButton(): boolean {
  //   return this.canEnableSubmit();
  // }

  // get isScoreCardDisabled(): boolean {
  //   const risk = this.riskAssessmentData?.[0];
  //   return !risk || risk.status !== "Initiated";
  // }

  onSubmitClick(): void {
    this.riskAssessmentData = this.riskAssessmentData.map((item) => ({
      ...item,
      status: "Submitted for Review",
    }));
    const firstItem = this.riskAssessmentData[0];
    const payload = {
      financialPeriod: firstItem.financialPeriod,
      departmentId: firstItem.departmentId,
      departmentName: firstItem.departmentName,
      approverId: firstItem.approverId,
      approverName: firstItem.approverName,
      status: firstItem.status,
      updatedBy: this.userName,
    };
    this.updateRiskAssessment(payload, this.riskAssessmentId);
  }

  onExportClick(event: any): void {
    const exportType = event.text;
    if (exportType === "PDF") {
      // this.downloadFile(payload, 'PDF');
    } else if (exportType === "Excel") {
      this.downloadFile("Excel");
    }
  }

  updateRiskAssessment(payload: any, riskAssessmentId: any): void {
    this.isLoading = true;
    this.riskAddInfoService
      .updateAssessments(payload, riskAssessmentId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.ewsNotificationService.showNotification(
            "Risk submitted successfully.",
          );
          this.getRiskAssessment();
        },
        error: (error) => {
          console.error("Failed to submit risk:", error);
          this.ewsNotificationService.showErrorNotification(
            "Failed to submit Risk. Please try again.",
          );
        },
      });
  }

  canEnablePostInherentTabs(): boolean {
    return (
      Array.isArray(this.inherentRiskDetails) &&
      this.inherentRiskDetails.length > 0 &&
      this.inherentRiskDetails.every(
        (item: any) =>
          Array.isArray(item.inherentRisks) && item.inherentRisks.length > 0,
      )
    );
  }

  onTabSelect(event: any) {
    const index = event.index;
    if ((index === 2 || index === 3) && !this.canEnablePostInherentTabs()) {
      this.ewsNotificationService.showErrorNotification(
        "Please complete all inherent risk assessments before proceeding.",
      );
      return;
    }
    this.selectedTabIndex = index;
    sessionStorage.setItem("selectedRiskTab", String(index));
  }

  onBackClick(): void {
    // this.router.navigate(['/side-navbar/department-risk-assessment'], {});
    this.location.back();
  }

  onScoreClick(): void {
    const id = this.raSno;
    if (id) {
      this.router.navigate([
        "/side-navbar/department-score-card",
        id,
        this.riskAssessmentId,
      ]);
      localStorage.setItem("fromRiskAddInfo", "true");
    }
  }

  toggleCollapse(event?: Event): void {
    event?.stopPropagation();
    this.isCollapsed = !this.isCollapsed;
  }

  getRiskAssessment(): void {
    this.riskCategoryOptions = ["High", "Medium", "Low"];
    this.getRiskAssessments();
  }

  setUserName(): void {
    const user = this.riskOwnerOptions.find((x) => x.id === this.userId);
    this.userName = user?.name ?? this.userId;
  }

  getDropdownData(): void {
    this.isLoading = true;
    forkJoin({
      mainScope: this.riskAddInfoService.getMainScope(),
      riskOwners: this.riskAddInfoService.getRiskOwner(),
    })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: ({ mainScope, riskOwners }) => {
          const departmentName = this.riskAssessmentData?.[0]?.departmentName;
          const filteredMainScope = (mainScope.result || []).filter(
            (scope: any) => scope.departmentName === departmentName,
          );
          this.mainScopeOptions = [
            ...new Map(
              filteredMainScope.map((item) => [
                item.mainScopeId,
                { name: item.mainScope, id: item.mainScopeId },
              ]),
            ).values(),
          ];
          this.mainScopeRes = filteredMainScope;
          this.riskOwnerOptions = (riskOwners.result || []).map(
            (user: any) => ({
              name: user.userName,
              id: user.userId,
            }),
          );
          this.setUserName();
        },
        error: () => {
          this.ewsNotificationService.showErrorNotification(
            "Failed to load dropdown data. Please try again.",
          );
        },
      });
  }

  getSubScope(mainScopeId: number): void {
    this.isLoading = true;
    this.riskAddInfoService
      .getSubScope(mainScopeId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (subScope) => {
          this.subScopeOptions = (subScope.result || []).map((items: any) => ({
            name: items.subScopeName,
            id: items.subScopeId,
          }));
        },
        error: (error) => {
          console.error("Failed to fetch assessments:", error);
        },
      });
  }

  private hasRiskValue(value: any): boolean {
    if (value === null || value === undefined) return false;
    // string
    if (typeof value === "string") {
      return value.trim().length > 0;
    }
    // number (impact / likelihood values)
    if (typeof value === "number") {
      return true;
    }
    // object { label, value }
    if (typeof value === "object") {
      if ("value" in value) {
        return value.value !== null && value.value !== undefined;
      }
      return Object.values(value).some(
        (v) =>
          (typeof v === "string" && v.trim().length > 0) ||
          typeof v === "number",
      );
    }
    return false;
  }

  hasInherentRisk(dataItem: any): boolean {
    return dataItem?.inherentRisks?.length > 0;
  }

  hasResidualRisk(dataItem: any): boolean {
    return dataItem?.residualRisks?.length > 0;
  }

  hasContingencyPlan(dataItem: any): boolean {
    return dataItem?.contigencyPlans?.length > 0;
  }

  onRiskValueChange(): void {
    const impact = this.selectedImpact?.value;
    const likelihood = this.selectedLikelihood?.value;

    if (!impact || !likelihood) {
      this.selectedInherentRiskRating = null;
      this.selectedInherentRiskScore = null;
      return;
    }
    const score = impact * likelihood;
    this.selectedInherentRiskScore = score;
    if (score >= 1 && score <= 6) {
      this.selectedInherentRiskRating = "Low";
    } else if (score > 6 && score <= 10) {
      this.selectedInherentRiskRating = "Medium";
    } else if (score > 10 && score <= 15) {
      this.selectedInherentRiskRating = "Medium-High";
    } else if (score > 15 && score <= 25) {
      this.selectedInherentRiskRating = "High";
    }
  }

  onResidualValueChange(): void {
    const keyLevel = this.selectedResidualKeyControlsLevel?.value;
    if (keyLevel) {
      this.selectedKeyControlScore = keyLevel;
    }
    if (!this.selectedInherentRiskScore || !keyLevel) {
      this.selectedKeyControlScore = null;
      this.selectedResidualRiskRating = null;
      this.selectedResidualRiskScore = null;
      return;
    }
    const score = Math.round(this.selectedInherentRiskScore / keyLevel);
    this.selectedResidualRiskScore = score;
    if (score >= 1 && score <= 6) {
      this.selectedResidualRiskRating = "Low";
    } else if (score > 6 && score <= 10) {
      this.selectedResidualRiskRating = "Medium";
    } else if (score > 10 && score <= 15) {
      this.selectedResidualRiskRating = "Medium-High";
    } else if (score > 15 && score <= 25) {
      this.selectedResidualRiskRating = "High";
    }
  }

  getImpactClass(value: string): string {
    switch (value) {
      case "Low":
        return "low-risk";
      case "Medium":
        return "medium-risk";
      case "Medium-High":
        return "medium-high-risk";
      case "High":
        return "high-risk";
      default:
        return "";
    }
  }

  getResidualRiskClass(value: string): string {
    switch (value) {
      case "Low":
        return "low-risk";
      case "Medium":
        return "medium-risk";
      case "Medium-High":
        return "medium-high-risk";
      case "High":
        return "high-risk";
      default:
        return "";
    }
  }

  getKeyControlLevelClass(value: number): string {
    switch (value) {
      case 1:
        return "weak-control";
      case 2:
        return "medium-control";
      case 3:
        return "strong-control";
      default:
        return "";
    }
  }

  getImpactColumn(value: string): string {
    switch (value) {
      case "Negligible":
        return "negligible-impact";
      case "Low":
        return "low-impact";
      case "Medium":
        return "medium-impact";
      case "High":
        return "high-impact";
      case "Extreme":
        return "extreme-impact";
      default:
        return "";
    }
  }

  getKeyControlColumn(value: string): string {
    switch (value) {
      case "Weak":
        return "weak-control";
      case "Medium":
        return "medium-control";
      case "Strong":
        return "strong-control";
      default:
        return "";
    }
  }

  resetDialogValues(): void {
    if (this.dialogueType === "Inherent Risk") {
      this.selectedImpact = null;
      this.selectedLikelihood = null;
      this.selectedInherentRiskScore = "";
      this.selectedInherentRiskRating = "";
      this.selectedInherentRemarks = "";
    }
    // residual
    if (this.dialogueType === "Risk Mitigation & Residual Risk") {
      this.selectedResidualKeyControls = "";
      this.selectedResidualKeyControlsLevel = null;
      this.selectedKeyControlScore = "";
      this.selectedResidualRiskRating = "";
      this.selectedResidualRiskScore = "";
      this.selectedResidualRemarks = "";
    }
    // contingency
    if (this.dialogueType === "Contingency Plan") {
      this.selectedContingencyPlan = "";
      this.selectedContingencyPlanRiskOwner = null;
      this.selectedContingencyPlanDueDate = null;
      this.selectedContingencyPlanRemarks = "";
    }
  }

  setDialogValues(rowData: any): void {
    if (this.dialogueType === "Inherent Risk") {
      const inherentRisks = rowData.inherentRisks?.[0];
      if (!inherentRisks) return;
      this.selectedImpact = {
        value: inherentRisks.impactScore,
        label: inherentRisks.impactLabel,
      };
      this.selectedLikelihood = {
        value: inherentRisks.likelihoodScore,
        label: inherentRisks.liklihoodLabel,
      };
      this.selectedInherentRiskScore = inherentRisks.inherentRiskScore;
      this.selectedInherentRiskRating = inherentRisks.inherentRiskRating;
      this.selectedInherentRemarks = inherentRisks.remarks || "";
    }
    //Risk Mitigation
    if (this.dialogueType === "Risk Mitigation & Residual Risk") {
      // this.selectedInherentRiskScore =
      //   rowData.inherentRisks?.[0].inherentRiskScore;
      const residualRisks = rowData.residualRisks?.[0];
      if (!residualRisks) return;
      this.selectedResidualKeyControls = residualRisks.keyControls;
      this.selectedResidualKeyControlsLevel = {
        value: residualRisks.keyControlScore,
        label: residualRisks.keyControlLevel,
      };
      this.selectedKeyControlScore = residualRisks.keyControlScore;
      this.selectedResidualRiskRating = residualRisks.residualRiskRating;
      this.selectedResidualRiskScore = residualRisks.residualRiskScore;
      this.selectedResidualRemarks = residualRisks.remarks || "";
    }
    // Contingency Plan
    if (this.dialogueType === "Contingency Plan") {
      const contingencyPlan = rowData.contigencyPlans?.[0];
      if (!contingencyPlan) return;
      this.selectedContingencyPlan = contingencyPlan.contigencyPlan;
      this.selectedContingencyPlanRiskOwner = {
        id: contingencyPlan.riskOwnerId,
        name: contingencyPlan.riskOwnerName,
      };
      this.selectedContingencyPlanDueDate = contingencyPlan.dueDate
        ? new Date(contingencyPlan.dueDate)
        : null;
      this.selectedContingencyPlanRemarks = contingencyPlan.remarks || "";
    }
  }

  openInherentDialog(rowData: any, mode: "add" | "view", type: string): void {
    this.selectedRiskId = rowData.riskId;
    this.riskDetailsSno = rowData.sno;
    this.dialogueMode = mode;
    this.dialogueType = type;

    if (mode === "add") {
      if (this.dialogueType === "Risk Mitigation & Residual Risk") {
        // if (!rowData.inherentRisks || rowData.inherentRisks.length === 0) {
        //   this.ewsNotificationService.showErrorNotification(
        //     'Please add Inherent Risk details first.',
        //   );
        //   return;
        // }
        this.selectedInherentRiskScore =
          rowData.inherentRisks?.[0].inherentRiskScore;
      }
      this.resetDialogValues();
    } else {
      this.setDialogValues(rowData);
    }

    this.showInherentRiskDialog = true;
  }

  closeInherentDialog(): void {
    this.showInherentRiskDialog = false;
    this.resetDialogValues();
    this.selectedRiskId = "";
    this.riskDetailsSno = "";
    this.dialogueMode = "";
    this.dialogueType = "";
  }

  hasValue(): boolean {
    if (this.dialogueType === "Inherent Risk") {
      return (
        this.selectedImpact?.value != null &&
        this.selectedLikelihood?.value != null &&
        this.selectedInherentRiskScore != null &&
        this.selectedInherentRiskRating != null
        // this.selectedInherentRemarks != null &&
        // this.selectedInherentRemarks.trim().length > 0
      );
    }
    if (this.dialogueType === "Risk Mitigation & Residual Risk") {
      return (
        this.selectedResidualKeyControls != null &&
        this.selectedResidualKeyControlsLevel != null &&
        this.selectedKeyControlScore != null &&
        this.selectedResidualRiskRating != null &&
        this.selectedResidualRiskScore != null
        // this.selectedResidualRemarks != null &&
        // this.selectedResidualRemarks.trim().length > 0
      );
    }
    if (this.dialogueType === "Contingency Plan") {
      return (
        this.selectedContingencyPlan != null &&
        this.selectedContingencyPlanRiskOwner != null &&
        this.selectedContingencyPlanDueDate != null
        // this.selectedContingencyPlanRemarks != null &&
        // this.selectedContingencyPlanRemarks.trim().length > 0
      );
    }
    return false;
  }

  saveInherentDialog(): void {
    if (this.dialogueType === "Inherent Risk") {
      const newInherentRisk = {
        raRiskDetailsSNo: this.riskDetailsSno,
        raSNo: this.raSno,
        riskAssessmentId: this.riskAssessmentId,
        impactScore: this.selectedImpact.value,
        impactLabel: this.selectedImpact.label,
        likelihoodScore: this.selectedLikelihood.value,
        liklihoodLabel: this.selectedLikelihood.label,
        inherentRiskScore: this.selectedInherentRiskScore,
        inherentRiskRating: this.selectedInherentRiskRating,
        remarks: this.selectedInherentRemarks,
        createdBy: this.userName,
      };
      this.saveInherentRisk(newInherentRisk);
    }
    if (this.dialogueType === "Risk Mitigation & Residual Risk") {
      const newResidualRisk = {
        raRiskDetailsSNo: this.riskDetailsSno,
        raSNo: this.raSno,
        riskAssessmentId: this.riskAssessmentId,
        keyControls: this.selectedResidualKeyControls,
        keyControlLevel: this.selectedResidualKeyControlsLevel.label,
        keyControlScore: this.selectedKeyControlScore,
        residualRiskScore: this.selectedResidualRiskScore,
        residualRiskRating: this.selectedResidualRiskRating,
        remarks: this.selectedResidualRemarks,
        createdBy: this.userName,
      };
      this.saveResidualRisk(newResidualRisk);
    }
    if (this.dialogueType === "Contingency Plan") {
      const newContingencyPlan = {
        raRiskDetailsSNo: this.riskDetailsSno,
        raSNo: this.raSno,
        riskAssessmentId: this.riskAssessmentId,
        contigencyPlan: this.selectedContingencyPlan,
        riskOwnerId: this.selectedContingencyPlanRiskOwner.id,
        riskOwnerName: this.selectedContingencyPlanRiskOwner.name,
        dueDate: this.selectedContingencyPlanDueDate,
        remarks: this.selectedContingencyPlanRemarks,
        createdBy: this.userName,
      };
      this.saveContingencyPlan(newContingencyPlan);
    }
  }

  onToggleChange(event: any, dataItem: any): void {
    this.riskDetailsSno = dataItem.sno;
    const data = {
      isActive: event.target.checked,
      updatedBy: this.userName,
    };
    if (data) {
      this.setActive(data);
    }
  }

  isValid(): boolean {
    return !(
      this.selectedMainScope &&
      this.selectedSubScope &&
      this.selectedRiskName &&
      this.selectedRiskDescription &&
      this.selectedRiskCategory &&
      this.selectedRiskOwner
    );
  }

  addNewRisk(): void {
    if (this.isEdit) {
      this.editingRisk = {
        raSNo: this.raSno,
        riskAssessmentId: this.riskAssessmentId,
        mainScopeId: this.selectedMainScope.id,
        mainScopeName: this.selectedMainScope.name,
        subScopeId: this.selectedSubScope.id,
        subScopeName: this.selectedSubScope.name,
        riskName: this.selectedRiskName,
        riskDescription: this.selectedRiskDescription,
        riskCategory: this.selectedRiskCategory,
        riskOwnerId: this.selectedRiskOwner.id,
        riskOwnerName: this.selectedRiskOwner.name,
        status: "Risk Initiated",
        isActive: true,
        updatedBy: this.userName,
      };
      this.updateRiskDetails(this.editingRisk, this.selectedsNo);
    } else {
      const newRisk = {
        raSNo: this.raSno,
        riskAssessmentId: this.riskAssessmentId,
        mainScopeId: this.selectedMainScope.id,
        mainScopeName: this.selectedMainScope.name,
        subScopeId: this.selectedSubScope.id,
        subScopeName: this.selectedSubScope.name,
        riskName: this.selectedRiskName,
        riskDescription: this.selectedRiskDescription,
        riskCategory: this.selectedRiskCategory,
        riskOwnerId: this.selectedRiskOwner.id,
        riskOwnerName: this.selectedRiskOwner.name,
        status: "Risk Initiated",
        isActive: true,
        createdBy: this.userName,
      };
      this.createNewRiskDetails(newRisk);
    }
  }

  defaultSelected(): void {
    this.selectedMainScope = null;
    this.selectedSubScope = null;
    this.selectedRiskName = "";
    this.selectedRiskDescription = "";
    this.selectedRiskCategory = "";
    this.selectedRiskOwner = null;
    // this.setNextRiskId();
  }

  editRisk(riskId: string): void {
    const riskToEdit = this.riskDetails.find((risk) => risk.riskId === riskId);
    if (!riskToEdit) {
      return;
    }
    this.isEdit = true;
    this.selectedsNo = riskToEdit.sno;
    this.selectedMainScope = {
      name: riskToEdit.mainScopeName,
      id: riskToEdit.mainScopeId,
    };
    this.selectedSubScope = {
      name: riskToEdit.subScopeName,
      id: riskToEdit.subScopeId,
    };
    this.selectedRiskName = riskToEdit.riskName;
    this.selectedRiskDescription = riskToEdit.riskDescription;
    this.selectedRiskCategory = riskToEdit.riskCategory;
    this.selectedRiskOwner = {
      name: riskToEdit.riskOwnerName,
      id: riskToEdit.riskOwnerId,
    };
    this.editingRisk = { ...riskToEdit };
  }

  toogleRiskAssessment(risks: any): void {
    this.isLoading = true;
    this.riskAddInfoService
      .updateRiskAssessment(risks)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.ewsNotificationService.showNotification(
            "Risk Assessment created successfully.",
          );
          this.getRiskAllDetails();
          this.defaultSelected();
        },
        error: (error) => {
          console.error("Failed to create assessment:", error);
          this.ewsNotificationService.showErrorNotification(
            "Failed to create Risk Assessment. Please try again.",
          );
        },
      });
  }

  getRiskAssessments(): void {
    this.isLoading = true;
    this.riskAddInfoService
      .getRiskAssessmentsById(this.riskAssessmentId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.riskAssessmentData = [response];
          this.raSno = this.riskAssessmentData[0].sno;
          if (
            this.riskAssessmentData[0]?.status === "Submitted for Review" ||
            this.riskAssessmentData[0]?.status === "Review Accepted" ||
            this.riskAssessmentData[0]?.status === "Approved"
          ) {
            this.viewMode = true;
          }
          this.getDropdownData();
          this.getRiskAllDetails();
        },
        error: (error) => {
          console.error("Failed to fetch assessments:", error);
        },
      });
  }

  createNewRiskDetails(risks: any): void {
    this.isLoading = true;
    this.riskAddInfoService
      .createRiskDetails(risks)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.ewsNotificationService.showNotification(
            "Risk Assessment created successfully.",
          );
          this.getRiskAllDetails();
          this.defaultSelected();
        },
        error: (error) => {
          console.error("Failed to create assessment:", error);
          if (error?.status === 409) {
            this.ewsNotificationService.showErrorNotification(
              "Risk detail already exists for this Risk Assessment.",
            );
          } else {
            this.ewsNotificationService.showErrorNotification(
              "Failed to create Risk Assessment. Please try again.",
            );
          }
        },
      });
  }

  updateRiskDetails(risks: any, sNo: any): void {
    this.isLoading = true;
    this.riskAddInfoService
      .updateRiskDetail(risks, sNo)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.editingRisk = null;
          this.selectedsNo = '';
          this.isEdit = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.ewsNotificationService.showNotification(
            "Risk Assessment created successfully.",
          );
          this.defaultSelected();
          this.getRiskAllDetails();
        },
        error: (error) => {
          console.error("Failed to create assessment:", error);
          this.ewsNotificationService.showErrorNotification(
            "Failed to create Risk Assessment. Please try again.",
          );
        },
      });
  }

  setActive(data: any): void {
    this.isLoading = true;
    this.riskAddInfoService
      .setActiveOrInactive(this.riskDetailsSno, data)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.riskDetailsSno = "";
        }),
      )
      .subscribe({
        next: (response) => {
          const action = response.isActive
            ? "Activated Successfully"
            : "Deactivated Successfully";
          this.ewsNotificationService.showNotification(action);
          this.getRiskAssessment();
        },
        error: (error) => {
          console.error("Failed", error);
          this.ewsNotificationService.showErrorNotification(
            "Failed to activate or deactivate Risk Assessment. Please try again.",
          );
        },
      });
  }

  getRiskAllDetails(): void {
    this.isLoading = true;
    this.riskAddInfoService
      .getRiskDetails(this.raSno)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          // this.riskDetails = response;
          this.riskDetails = response.map((item: any) => {
            const inherent = item.inherentRisks?.[0] || {};
            const residual = item.residualRisks?.[0] || {};
            const contingency = item.contigencyPlans?.[0] || {};

            return {
              ...item,
              // Inherent Risk
              impactScore: inherent.impactScore || "-",
              impact: inherent.impactLabel || "-",
              likelihoodScore: inherent.likelihoodScore || "-",
              liklihoodLabel: inherent.liklihoodLabel || "-",
              inherentRiskScore: inherent.inherentRiskScore || "-",
              inherentRiskRating: inherent.inherentRiskRating || "-",
              inherentRemarks: inherent.remarks || "-",

              // Residual Risk (Controls)
              keyControlLevel: residual.keyControlLevel || "-",
              keyControlScore: residual.keyControlScore || "-",
              keyControls: residual.keyControls || "-",
              residualRiskScore: residual.residualRiskScore || "-",
              residualRiskRating: residual.residualRiskRating || "-",
              residualRiskRemarks: residual.remarks || "-",

              // Contingency Plan
              contigencyPlan: contingency.contigencyPlan || "-",
              planOwnerName: contingency.planOwnerName || "-",
              dueDate: contingency.dueDate || "-",
              planRemarks: contingency.remarks || "-",
            };
          });
          this.inherentRiskDetails = response;
        },
        error: (error) => {
          console.error("Failed to fetch assessments:", error);
        },
      });
  }

  getInherentRisks(): void {
    this.isLoading = true;
    this.riskAddInfoService
      .getInherentRisk(this.raSno)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.inherentRiskDetails = [response];
        },
        error: (error) => {
          console.error("Failed to fetch assessments:", error);
        },
      });
  }

  saveInherentRisk(inherent: any): void {
    this.isLoading = true;
    this.riskAddInfoService
      .saveOrUpdateInherentRisk(inherent)
      .pipe(
        finalize(() => {
          this.closeInherentDialog();
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.ewsNotificationService.showNotification(
            "Inherent Risk saved successfully.",
          );
          this.getRiskAllDetails();
        },
        error: (error) => {
          console.error("Failed to save Residual Risk:", error);
          this.ewsNotificationService.showErrorNotification(
            "Failed to save Inherent Risk. Please try again.",
          );
        },
      });
  }

  saveResidualRisk(residual: any): void {
    this.isLoading = true;
    this.riskAddInfoService
      .saveOrUpdateResidualRisk(residual)
      .pipe(
        finalize(() => {
          this.closeInherentDialog();
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.ewsNotificationService.showNotification(
            "Residual Risk saved successfully.",
          );
          this.getRiskAllDetails();
        },
        error: (error) => {
          console.error("Failed to save Residual Risk:", error);
          this.ewsNotificationService.showErrorNotification(
            "Failed to save Residual Risk. Please try again.",
          );
        },
      });
  }

  saveContingencyPlan(contingency: any): void {
    this.isLoading = true;
    this.riskAddInfoService
      .saveOrUpdateContingencyPlan(contingency)
      .pipe(
        finalize(() => {
          this.closeInherentDialog();
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.ewsNotificationService.showNotification(
            "Contingency Plan saved successfully.",
          );
          this.getRiskAllDetails();
        },
        error: (error) => {
          console.error("Failed to save Contingency Plan:", error);
          this.ewsNotificationService.showErrorNotification(
            "Failed to save Contingency Plan. Please try again.",
          );
        },
      });
  }

  downloadFile(fileType: "PDF" | "Excel"): void {
    this.isLoading = true;
    const serviceCall =
      fileType === "PDF"
        ? this.riskAddInfoService.exportPDF(this.userName)
        : this.riskAddInfoService.exportExcel(this.userName, this.raSno);

    serviceCall
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe(
        (response: Blob) => {
          const blob = new Blob([response], {
            type:
              fileType === "PDF"
                ? "application/pdf"
                : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          });

          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `Dashboard${fileType}.${
            fileType === "PDF" ? "pdf" : "xlsx"
          }`;
          a.click();
          window.URL.revokeObjectURL(url);
        },
        (error) => {
          console.error(`Error exporting ${fileType} report:`, error);
          this.ewsNotificationService.showErrorNotification(
            `Failed to export the ${fileType} report. Please try again.`,
          );
        },
      );
  }
}
