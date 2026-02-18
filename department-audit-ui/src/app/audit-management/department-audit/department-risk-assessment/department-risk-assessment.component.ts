import { Component, HostListener, OnInit } from "@angular/core";
import { GridDataResult, PageChangeEvent } from "@progress/kendo-angular-grid";
import { PagerType } from "@progress/kendo-angular-pager";
import { PagerPosition } from "@progress/kendo-angular-listview";
import {
  filterBy,
  CompositeFilterDescriptor,
  FilterDescriptor,
  SortDescriptor,
  orderBy,
} from "@progress/kendo-data-query";
import { EwsNotificationService } from "src/app/services/ews-notification.service";
import { DepartmentRiskAssessmentService } from "./service/department-risk-assessment.service";
import { finalize } from "rxjs/operators";
import { Router } from "@angular/router";
import { forkJoin } from "rxjs";

@Component({
  selector: "department-risk-assessment",
  templateUrl: "./department-risk-assessment.component.html",
  styleUrls: ["./department-risk-assessment.component.scss"],
})
export class DepartmentRiskAssessmentComponent implements OnInit {
  isLoading: boolean = false;
  skip = 0;
  pageSize = 10;
  buttonCount = 5;
  public type: PagerType = "numeric";
  public position: PagerPosition = "bottom";
  public maxGridWidth: any;
  financialYears: any[] = [];
  public financialPeriods: any[] = [];
  public departmentsOptions: any[] = [];
  public approversOptions: any[] = [];
  riskHeader = [
    {
      fieldName: "isChecked",
      displayName: "",
      width: "20",
      className: "center-class",
    },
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
    {
      fieldName: "takeAction",
      displayName: "Take Actions",
      width: "70",
      className: "center-class",
      action: "view",
    },
  ];

  public filters: CompositeFilterDescriptor | null = null;
  public sortDescriptor: SortDescriptor[] = [];
  public selectedFinancialYear: string = "";
  public selectedFinancialPeriod: string = "";
  public selectedDepartment: any = null;
  public selectedApprover: any = null;
  public userGroup: string = "";
  public userName: string = "";
  public userId: string = "";
  // public riskAssessmentId: string = '';
  public currentRiskAssessmentId: string = "";
  public selectedRiskAssessmentId: string = "";
  public riskAssessmentData: any[] = [];
  public gridView: GridDataResult;
  info = true;
  previousNext = true;
  isSelected: boolean = false;
  isCreated: boolean = false;
  isShowDelete: boolean = false;

  constructor(
    private ewsNotificationService: EwsNotificationService,
    private departmentRiskAssessmentService: DepartmentRiskAssessmentService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const userDetails = JSON.parse(
      sessionStorage.getItem("userDetails") || "{}",
    );
    this.userName = userDetails["username"] || "";
    this.userId = userDetails["username"] || "";
    const usg = userDetails["userGroups"] || [];
    if (usg.indexOf("Audit-Maker") >= 0) this.userGroup = "Maker";
    this.getScreenSize();
    this.generateFinancialYears();
    this.getDropdownData();
    this.getRiskAssessment();
    this.userGroup = "Maker";
  }

  @HostListener("window:resize", ["$event"])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 130 + "px";
  }

  isAllSelected(): boolean {
    return (
      this.selectedFinancialYear !== "" &&
      this.selectedFinancialPeriod !== "" &&
      this.selectedDepartment !== null &&
      this.selectedApprover !== null
    );
  }

  getSelectedRows(): any[] {
    return this.riskAssessmentData.filter((row) => row.isChecked);
  }

  onRiskAddInfo(): void {
    const id = this.currentRiskAssessmentId;
    sessionStorage.setItem("selectedRiskTab", "0");
    if (id) {
      this.router.navigate(["/side-navbar/risk-add-info", id]);
    }
  }

  onResumeAssessment(): void {
    const selectedRows = this.getSelectedRows();
    const id = selectedRows[0]?.riskAssessmentId;
    sessionStorage.setItem("selectedRiskTab", "0");
    if (id) {
      this.router.navigate(["/side-navbar/risk-add-info", id]);
    }
  }

  onAction(dataItem: any, type: "view" | "edit"): void {
    const id = dataItem.riskAssessmentId;
    sessionStorage.setItem("selectedRiskTab", "0");
    if (!id) return;
    if (type === "view") {
      this.router.navigate(["/side-navbar/risk-add-info", id], {
        queryParams: { type: "view" },
      });
    } else {
      this.router.navigate(["/side-navbar/risk-add-info", id]);
    }
  }

  onClose(): void {
    this.isShowDelete = false;
  }

  onToggleChange(event: any, dataItem: any): void {
    this.selectedRiskAssessmentId = dataItem.riskAssessmentId;
    const data = {
      isActive: event.target.checked,
      updatedBy: this.userName,
    };
    if (data) {
      this.setActive(data);
    }
  }

  onDeleteClick(): void {
    const selectedRows = this.getSelectedRows();
    if (selectedRows.length === 0) {
      this.ewsNotificationService.showErrorNotification(
        "Please select a Risk Assessment to delete.",
      );
      return;
    }
    if (selectedRows.length > 1) {
      this.ewsNotificationService.showErrorNotification(
        "Please select only one Risk Assessment.",
      );
      return;
    }
    this.selectedRiskAssessmentId = selectedRows[0].riskAssessmentId;
    this.isShowDelete = true;
  }

  generateFinancialYears() {
    const startYear = 2000;
    const endYear = new Date().getFullYear() + 10;
    this.financialYears = [];
    for (let year = startYear; year <= endYear; year++) {
      this.financialYears.push(year.toString());
    }
  }

  onCreateRisk(): void {
    if (
      !this.selectedFinancialYear ||
      !this.selectedFinancialPeriod ||
      !this.selectedDepartment?.id ||
      !this.selectedDepartment?.name ||
      !this.selectedApprover?.name ||
      !this.selectedApprover?.id
    ) {
      this.ewsNotificationService.showErrorNotification(
        "Please select all mandatory fields before creating Risk Assessment.",
      );
      return;
    }
    const data = {
      financialYear: this.selectedFinancialYear,
      financialPeriod: this.selectedFinancialPeriod,
      departmentId: this.selectedDepartment.id,
      departmentName: this.selectedDepartment.name,
      approverName: this.selectedApprover.name,
      approverId: this.selectedApprover.id,
      status: "Initiated",
      createdBy: this.userName,
    };
    this.createNewRiskAssessment(data);
  }

  // onCheckboxChange(event: Event, row: any): void {
  //   const checked = (event.target as HTMLInputElement).checked;
  //   row.isChecked = checked;
  //   this.isSelected = checked;
  // }

  onCheckboxChange(event: Event, selectedItem: any): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.riskAssessmentData.forEach((item: any) => {
      item.isChecked = false;
    });
    if (checked) {
      selectedItem.isChecked = true;
      this.isSelected = true;
    } else {
      this.isSelected = false;
    }
  }

  onExportClick(event: any): void {
    const exportType = event.text;
    if (exportType === "PDF") {
      // this.downloadFile(payload, 'PDF');
    } else if (exportType === "Excel") {
      this.downloadFile("Excel");
    }
  }

  onPageChange(event: PageChangeEvent): void {
    this.skip = event.skip;
    this.pageSize = event.take;
    this.loadGridData();
  }

  public onFilterChange(event: CompositeFilterDescriptor | null): void {
    this.filters = event || null;
    this.skip = 0;
    this.loadGridData();
  }

  public onSortChange(event: SortDescriptor[]): void {
    this.sortDescriptor = event;
    this.loadGridData();
  }

  loadGridData(): void {
    let data = this.riskAssessmentData;
    if (this.filters && this.filters.filters?.length > 0) {
      data = filterBy(data, this.filters);
    }
    if (this.sortDescriptor && this.sortDescriptor.length) {
      data = orderBy(data, this.sortDescriptor);
    }
    this.gridView = {
      data: data.slice(this.skip, this.skip + this.pageSize),
      total: data.length,
    };
  }

  getRiskAssessment(): void {
    this.financialPeriods = ["Q1", "Q2", "Q3", "Q4"];
    this.getAllRiskAssessments();
  }

  setUserName(): void {
    const user = this.approversOptions.find((x) => x.id === this.userId);
    this.userName = user?.name ?? this.userId;
  }

  getDropdownData(): void {
    this.isLoading = true;
    forkJoin({
      departments: this.departmentRiskAssessmentService.getDepartment(),
      approvers: this.departmentRiskAssessmentService.getApprover(),
    })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: ({ departments, approvers }) => {
          this.departmentsOptions = (departments.result || []).map(
            (dept: any) => ({
              name: dept.department,
              id: dept.departmentId,
            }),
          );
          this.approversOptions = (approvers.result || []).map((user: any) => ({
            name: user.userName,
            id: user.userId,
          }));
          this.setUserName();
        },
        error: () => {
          // this.ewsNotificationService.showErrorNotification(
          //   'Failed to load dropdown data. Please try again.'
          // );
        },
      });
  }

  createNewRiskAssessment(risks: any): void {
    this.isLoading = true;
    this.departmentRiskAssessmentService
      .createNewAssessments(risks)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          // this.riskAssessmentId = response.riskAssessesmentId;
          this.currentRiskAssessmentId = response.riskAssessmentId;
          this.isCreated = true;
          this.ewsNotificationService.showNotification(
            "Risk Assessment created successfully.",
          );
          this.getRiskAssessment();
        },
        error: (error) => {
          console.error("Failed to create assessment:", error);
          this.ewsNotificationService.showErrorNotification(
            "Failed to create Risk Assessment. Please try again.",
          );
        },
      });
  }

  onDeleteConfirm(): void {
    if (!this.selectedRiskAssessmentId) {
      return;
    }
    this.isLoading = true;
    this.departmentRiskAssessmentService
      .deleteRiskAssessment(this.selectedRiskAssessmentId)
      .pipe(
        finalize(() => {
          // this.isLoading = false;
        }),
      )
      .subscribe({
        next: () => {
          this.ewsNotificationService.showNotification(
            "Risk Assessment deleted successfully",
          );

          this.isShowDelete = false;
          this.selectedRiskAssessmentId = "";
          this.loadGridData();
        },
        error: () => {
          this.ewsNotificationService.showErrorNotification(
            "Error deleting Risk Assessment",
          );
        },
      });
  }

  getAllRiskAssessments(): void {
    this.isLoading = true;
    this.departmentRiskAssessmentService
      .getAllRiskAssessments()
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.riskAssessmentData = response;
        },
        error: (error) => {
          console.error("Failed to fetch assessments:", error);
        },
      });
  }

  setActive(data: any): void {
    this.isLoading = true;
    this.departmentRiskAssessmentService
      .setActiveOrInactive(this.selectedRiskAssessmentId, data)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.selectedRiskAssessmentId = "";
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

  downloadFile(fileType: "PDF" | "Excel"): void {
    this.isLoading = true;
    const serviceCall =
      fileType === "PDF"
        ? this.departmentRiskAssessmentService.exportPDF(this.userName)
        : this.departmentRiskAssessmentService.exportExcel(this.userName);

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
