import { Component, HostListener, OnInit, ViewChild } from "@angular/core";
import { EwsNotificationService } from "src/app/services/ews-notification.service";
import { finalize } from "rxjs/operators";
import { ActivatedRoute, Router } from "@angular/router";
import { PagerType } from "@progress/kendo-angular-pager";
import { PagerPosition } from "@progress/kendo-angular-listview";
import {
  filterBy,
  CompositeFilterDescriptor,
  FilterDescriptor,
  SortDescriptor,
  orderBy,
} from "@progress/kendo-data-query";
import { GridDataResult, PageChangeEvent } from "@progress/kendo-angular-grid";
import { DepartmentRiskAssessmentService } from "../../department-risk-assessment/service/department-risk-assessment.service";
import { EngagementPlanSummaryService } from "./service/engagement-plan-summary.service";
import { DatePipe, Location } from "@angular/common";
import {
  DateRangePopupComponent,
  SelectionRange,
} from "@progress/kendo-angular-dateinputs";

@Component({
  selector: "engagement-plan-summary",
  templateUrl: "./engagement-plan-summary.component.html",
  styleUrls: ["./engagement-plan-summary.component.scss"],
  providers: [DatePipe],
})
export class EngagementPlanSummaryComponent implements OnInit {
  isLoading: boolean = false;
  skip = 0;
  pageSize = 10;
  buttonCount = 5;
  public type: PagerType = "numeric";
  public position: PagerPosition = "bottom";
  public maxGridWidth: any;
  public gridView: GridDataResult;
  info = true;
  previousNext = true;
  public userGroup: string = "";
  public userName: string = "";
  public userId: string = "";
  public diapId: string = "";
  public currentStatus: string = "";
  public engagementData: any[] = [];
  public attendeesData: any[] = [];
  public lorDetails: any[] = [];
  public savedLorDetails: any[] = [];
  public lorDocumentDetails: any[] = [];
  public auditScopeOptions: any[] = [];
  public responsiblePersonOptions: any[] = [];
  public filters: CompositeFilterDescriptor | null = null;
  public sortDescriptor: SortDescriptor[] = [];
  selectedTabIndex = 1;
  public viewMode: boolean = false;
  public isEdit: boolean = false;
  public editingLor: any = null;
  public editingDocumentLor: any = null;
  selectedDiapId!: string;
  public selectedsNo: string = "";
  public showAddDialog: boolean = false;
  public selectedAuditScopeName: string = "";
  public isEditDocument: boolean = false;
  public range: SelectionRange = { start: null, end: null };

  engagementHeader = [
    { fieldName: "sno", displayName: "S. No.", width: "50" },
    {
      fieldName: "diapId",
      displayName: "DIAP ID",
      width: "110",
    },
    { fieldName: "departmentName", displayName: "Department", width: "100" },
    {
      fieldName: "financialYear",
      displayName: "Financial Year",
      width: "100",
    },
    { fieldName: "month", displayName: "Month", width: "130" },
    { fieldName: "dateRange", displayName: "Date Range", width: "100" },
    { fieldName: "auditorName", displayName: "Auditor", width: "100" },
    { fieldName: "reviewerName", displayName: "Reviewer", width: "100" },
    { fieldName: "status", displayName: "Status", width: "100" },
  ];

  attendeesHeader = [
    { fieldName: "sno", displayName: "S. No.", width: "50" },
    {
      fieldName: "name",
      displayName: "Name",
      width: "100",
    },
    { fieldName: "title", displayName: "Title", width: "100" },
    {
      fieldName: "department",
      displayName: "Department",
      width: "100",
    },
    { fieldName: "isAttendance", displayName: "Attendance", width: "60" },
  ];

  defaultLor = {
    // diapId: "",
    auditScope: "",
    subScope: "",
    referenceNumber: "",
    remarks: "",
    responsiblePerson: "",
    dueDate: "",
    isAdd: true,
  };

  defaultLorDocument = {
    // diapId: "",
    document: "",
    isAdd: true,
  };

  sampleDetails = [
    { ...this.defaultLor },
    {
      diapId: "DIAP-2025-001",
      auditScopeName: "Financial Audit",
      scopeRating: "Revenue Verification",
      referenceNumber: "REF-FA-001",
      remarks:
        "Mismatch identified in Q1 revenue records. Reconciliation required.",
      responsiblePersonName: "Rahul Sharma",
      dueDate: "2026-03-15",
      isActive: true,
    },
    {
      diapId: "DIAP-2025-002",
      auditScopeName: "Operational Audit",
      scopeRating: "Inventory Management",
      referenceNumber: "REF-OA-002",
      remarks: "Stock variance observed between system and physical count.",
      responsiblePersonName: "Priya Nair",
      dueDate: "2026-03-20",
      isActive: true,
    },
    {
      diapId: "DIAP-2025-003",
      auditScopeName: "IT Audit",
      scopeRating: "Access Control Review",
      referenceNumber: "REF-IT-003",
      remarks: "Inactive user accounts not disabled as per policy.",
      responsiblePersonName: "Arjun Mehta",
      dueDate: "2026-03-25",
      isActive: true,
    },
  ];

  sampleDocumentDetails = [
    { ...this.defaultLorDocument },
    {
      lorSrNo: "DIAP-2025-001",
      diapId: "DIAP-2025-002",
      documents: [
        {
          id: 1,
          name: "Mismatch identified in Q1 revenue records. Reconciliation required.",
          srNo: "",
        },
        { id: 2, name: "Revenue approval missing for March closing." },
      ],
      isActive: true,
    },
  ];

  sampleEngagementData = [
    {
      diapId: "DIAP-2025-001",
      departmentName: "Finance",
      financialYear: "2025-2026",
      month: "January",
      dateRange: "01-01-2026 to 31-01-2026",
      auditorName: "Rahul Sharma",
      reviewerName: "Anita Verma",
      status: "Approved",
      takeAction: "view",
    },
    {
      diapId: "DIAP-2025-002",
      departmentName: "Human Resources",
      financialYear: "2025-2026",
      month: "February",
      dateRange: "01-02-2026 to 28-02-2026",
      auditorName: "Priya Nair",
      reviewerName: "Sandeep Kumar",
      status: "Submitted",
      takeAction: "view",
    },
    {
      diapId: "DIAP-2025-003",
      departmentName: "IT",
      financialYear: "2025-2026",
      month: "March",
      dateRange: "01-03-2026 to 31-03-2026",
      auditorName: "Arjun Mehta",
      reviewerName: "Neha Joshi",
      status: "Approved",
      takeAction: "view",
    },
    {
      diapId: "DIAP-2025-004",
      departmentName: "Operations",
      financialYear: "2025-2026",
      month: "April",
      dateRange: "01-04-2026 to 30-04-2026",
      auditorName: "Vikram Singh",
      reviewerName: "Kavita Rao",
      status: "Rejected",
      takeAction: "view",
    },
    {
      diapId: "DIAP-2025-005",
      departmentName: "Procurement",
      financialYear: "2025-2026",
      month: "May",
      dateRange: "01-05-2026 to 31-05-2026",
      auditorName: "Manoj Gupta",
      reviewerName: "Sneha Reddy",
      status: "Pending",
      takeAction: "view",
    },
  ];

  sampleAttendeesData = [
    {
      sno: 1,
      name: "Rahul Sharma",
      title: "Senior Auditor",
      department: "Finance",
      isAttendance: true,
    },
    {
      sno: 2,
      name: "Priya Nair",
      title: "Audit Manager",
      department: "Operations",
      isAttendance: false,
    },
  ];
  //lor values
  public selectedAuditScope: any = null;
  public selectedScopeRating: any = null;
  public selectedReferenceNumber: any = null;
  public selectedRemarks: any = null;
  public selectedResponsiblePerson: any = null;
  public selectedDueDate: any = null;

  //lor Document Value
  public selectedDocument: any = null;

  initiateMeetingFormFields: any[] = [
    {
      label: "Meeting Name",
      fieldRenderType: "textField",
      fieldName: "meetingName",
      isAdd: true,
      className: "col-3",
    },
    {
      label: "Meeting Date",
      fieldRenderType: "dateField",
      isAdd: true,
      fieldName: "meetingDate",
      className: "col-3",
      pipeFormat: "dd/MM/YYYY",
    },
    {
      label: "Start Time",
      fieldRenderType: "timerField",
      isAdd: true,
      fieldName: "startTime",
      className: "col-3",
      pipeFormat: "HH:mm:ss",
    },
    {
      label: "End Time",
      fieldRenderType: "timerField",
      isAdd: true,
      fieldName: "endTime",
      pipeFormat: "HH:mm:ss",
      className: "col-3",
    },
    {
      label: "Location",
      fieldRenderType: "textField",
      isAdd: true,
      fieldName: "location",
      className: "col-3",
    },
    {
      label: "Reminder",
      fieldRenderType: "textField",
      isAdd: true,
      fieldName: "reminder",
      fieldType: "number",
      className: "col-3",
    },
    {
      label: "Attendees",
      fieldRenderType: "selectField",
      fieldName: "attendees",
      isAdd: true,
      className: "col-6",
      isMulti: true,
      pickListValues: [
        { name: "", email: "" },
        { name: "John Doe - Engagement Lead - Rt360", email: "john@gmail.com" },
        { name: "Shamma - Engagement Lead - Rt360", email: "shamma@gmail.com" },
        {
          name: "Jane Smith - Engagement Manager - Rt360",
          email: "jane@gmail.com",
        },
        {
          name: "Raj Patel - Engagement Director - Rt360",
          email: "raj@gmail.com",
        },
        { name: "Dev - Engagement Director - Rt360", email: "dev@gmail.com" },
      ],
    },
    {
      label: "Agenda",
      fieldRenderType: "textAreaField",
      isAdd: true,
      fieldName: "agenda",
      className: "col-6",
    },
    {
      label: "Sharepoint Link",
      fieldRenderType: "linkField",
      isAdd: true,
      isMulti: false,
      fieldName: "attachment",
      className: "col-6",
    },
  ];

  public momDetails: any = {
    meeting: {
      meetingName: "",
      meetingDate: null,
      startTime: null,
      endTime: null,
      location: "",
      reminder: null,
      attendees: [],
      agenda: "",
      attachment: "",
    },
  };

  constructor(
    private ewsNotificationService: EwsNotificationService,
    private engagementPlanSummaryService: EngagementPlanSummaryService,
    private departmentRiskAssessmentService: DepartmentRiskAssessmentService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private location: Location,
    public datePipe: DatePipe,
  ) {}

  ngOnInit(): void {
    const userDetails = JSON.parse(
      sessionStorage.getItem("userDetails") || "{}",
    );
    this.userName = userDetails["username"] || "";
    this.userId = userDetails["username"] || "";
    const usg = userDetails["userGroups"] || [];
    if (usg.indexOf("Audit-Checker") >= 0) this.userGroup = "Checker";
    this.getScreenSize();
    this.activatedRoute.paramMap.subscribe((params) => {
      this.diapId = params.get("id") || "";
    });
    this.getEngagementPlan();
    // this.range["start"] = new Date();
    // this.range["end"] = new Date(
    //   new Date().setMonth(new Date().getMonth() + 1),
    // );
    this.userGroup = "Checker";
  }

  @HostListener("window:resize", ["$event"])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 130 + "px";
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
    // this.engagementData = this.sampleEngagementData.filter(
    //   (item) => item.diapId === this.diapId,
    // );
    let data = this.engagementData;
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

  public get formattedValue(): string {
    if (!(this.range && this.range.start && this.range.end)) {
      return "";
    }

    return (
      this.datePipe.transform(this.range.start, "dd/MM/yyyy") +
      " - " +
      this.datePipe.transform(this.range.end, "dd/MM/yyyy")
    );
  }

  onPopupClose(): void {
    // Optional: you can handle something here if needed
  }

  onBackClick(): void {
    this.location.back();
  }

  onTabSelect(event: any) {
    const index = event.index;
    this.selectedTabIndex = index;
  }

  onExportClick(event: any): void {
    const exportType = event.text;
    if (exportType === "PDF") {
      // this.downloadFile(payload, 'PDF');
    } else if (exportType === "Excel") {
      this.downloadFile("Excel");
    }
  }

  getLastWeek() {
    const today = new Date();
    const day = today.getDay();
    const diffToMonday = today.getDate() - day - 6;

    const start = new Date(today.setDate(diffToMonday));
    const end = new Date(today.setDate(diffToMonday + 6));

    return { start, end };
  }

  getThisMonth() {
    const now = new Date();
    return {
      start: new Date(now.getFullYear(), now.getMonth(), 1),
      end: new Date(now.getFullYear(), now.getMonth() + 1, 0),
    };
  }

  isValid(): boolean {
    return !(
      this.selectedAuditScope &&
      // this.selectedScopeRating &&
      // this.selectedReferenceNumber &&
      this.selectedRemarks &&
      this.selectedResponsiblePerson &&
      this.selectedDueDate
    );
  }

  resetValues(): void {
    this.selectedAuditScope = null;
    this.selectedScopeRating = null;
    this.selectedReferenceNumber = null;
    this.selectedRemarks = null;
    this.selectedResponsiblePerson = null;
    this.selectedDueDate = null;
  }

  // addNewLor(): void {
  //   if (this.isEdit) {
  //     this.editingLor = {
  //       auditScope: this.selectedAuditScope.name,
  //       scopeRatings: this.selectedScopeRating,
  //       referenceNumber: this.selectedReferenceNumber,
  //       remarks: this.selectedRemarks,
  //       responsiblePerson: this.selectedResponsiblePerson.name,
  //       dueDate: this.selectedDueDate,
  //       isAdd: false,
  //       isActive: true,
  //       updatedBy: this.userName,
  //     };

  //     // this.updateLorDetails(this.editingLor, this.selectedIndex);
  //   } else {
  //     const newLor = {
  //       auditScope: this.selectedAuditScope.name,
  //       scopeRatings: this.selectedScopeRating,
  //       referenceNumber: this.selectedReferenceNumber,
  //       remarks: this.selectedRemarks,
  //       responsiblePerson: this.selectedResponsiblePerson.name,
  //       dueDate: this.selectedDueDate,
  //       isAdd: false,
  //       isActive: true,
  //       createdBy: this.userName,
  //     };

  //     // this.createNewLorDetails(newLor);
  //   }
  //   this.resetValues();
  // }

  addNewLor(): void {
    if (this.isEdit) {
      const index = this.lorDetails.findIndex(
        (lor) => lor.diapId === this.editingLor.diapId,
      );
      if (index !== -1) {
        this.lorDetails[index] = {
          ...this.editingLor,
          auditScopeName: this.selectedAuditScope.name,
          auditScopeId: this.selectedAuditScope.id,
          scopeRating: this.selectedScopeRating,
          referenceNumber: this.selectedReferenceNumber,
          remarks: this.selectedRemarks,
          responsiblePersonName: this.selectedResponsiblePerson.name,
          responsiblePersonId: this.selectedResponsiblePerson.id,
          dueDate: this.selectedDueDate,
          isActive: true,
        };
      }
      this.isEdit = false;
    } else {
      const newRow = {
        diapId: "DIAP-2025-002",
        auditScopeName: this.selectedAuditScope.name,
        auditScopeId: this.selectedAuditScope.id,
        scopeRating: this.selectedScopeRating,
        referenceNumber: this.selectedReferenceNumber,
        remarks: this.selectedRemarks,
        responsiblePersonName: this.selectedResponsiblePerson.name,
        responsiblePersonId: this.selectedResponsiblePerson.id,
        dueDate: this.selectedDueDate,
        isAdd: false,
        isActive: true,
      };
      const defaultRow = this.lorDetails[0];
      this.lorDetails = [defaultRow, ...this.lorDetails.slice(1), newRow];
    }
    this.resetValues();
  }

  editLor(diapId: string): void {
    const lorToEdit = this.lorDetails.find((lor) => lor.diapId === diapId);
    if (!lorToEdit) {
      return;
    }
    this.isEdit = true;
    this.selectedsNo = lorToEdit.sno;
    this.selectedAuditScope = {
      name: lorToEdit.auditScopeName,
      id: lorToEdit.auditScopeId,
    };
    this.selectedScopeRating = lorToEdit.scopeRating;
    this.selectedReferenceNumber = lorToEdit.referenceNumber;
    this.selectedRemarks = lorToEdit.remarks;
    this.selectedResponsiblePerson = {
      name: lorToEdit.responsiblePersonName,
      id: lorToEdit.responsiblePersonId,
    };
    this.selectedDueDate = lorToEdit.dueDate;
    this.editingLor = { ...lorToEdit };
  }

  openDocumentDialog(rowData: any): void {
    this.selectedAuditScopeName = rowData.auditScopeName;
    this.selectedDiapId = rowData.diapId; // ✅ IMPORTANT

    const filteredDocs = this.sampleDocumentDetails.filter(
      (d) => d.diapId === rowData.diapId,
    );

    const flatData = filteredDocs.reduce((acc: any[], item: any) => {
      if (!item.documents) return acc;

      const docs = item.documents.map((doc: any) => ({
        diapId: item.diapId,
        documentId: doc.id,
        document: doc.name,
        isActive: item.isActive,
        isAdd: false,
      }));

      return acc.concat(docs);
    }, []);

    this.lorDocumentDetails = [{ document: "", isAdd: true }, ...flatData];

    this.showAddDialog = true;
  }

  onSubmitClick(): void {
    this.showAddDialog = false;

    this.selectedDocument = null;
    this.isEdit = false;
    this.editingDocumentLor = null;
  }

  onSaveClick() {
    if (!this.hasEmptyDocuments()) {
      console.log(this.hasEmptyDocuments);
      return;
    }

    console.log("SubmitData", this.lorDetails);

    // Switch to Kick-Off tab
    this.selectedTabIndex = 1;
  }

  hasEmptyDocuments(): boolean {
    const activeDiaps = this.lorDetails.filter(
      (d) => d.isActive !== false && d.diapId,
    );

    if (activeDiaps.length === 0) return false;

    return activeDiaps.every((diap) => {
      const docGroup = this.sampleDocumentDetails.find(
        (sd) => sd.diapId === diap.diapId,
      );

      return docGroup && docGroup.documents.length >= 0;
    });
  }

  closeAddDialog(): void {
    this.showAddDialog = false;
    // this.resetDialogValues();
    // this.selectedRiskId = "";
    // this.riskDetailsSno = "";
    // this.dialogueMode = "";
    // this.dialogueType = "";
  }
  getDocumentCount(diapId: string): number {
    const diap = this.sampleDocumentDetails.find((d) => d.diapId === diapId);

    if (!diap || !diap.documents) return 0;

    return diap.documents.length;
  }

  getEngagementPlan(): void {
    this.attendeesData = [...this.sampleAttendeesData]
    this.engagementData = this.sampleEngagementData.filter(
      (item) => item.diapId === this.diapId,
    );

    this.auditScopeOptions = [
      { id: 1, name: "Financial Audit" },
      { id: 2, name: "Operational Audit" },
      { id: 3, name: "Compliance Audit" },
      { id: 4, name: "IT Audit" },
      { id: 5, name: "Internal Control Review" },
      { id: 6, name: "Risk Assessment" },
      { id: 7, name: "Performance Audit" },
      { id: 8, name: "Process Audit" },
    ];
    this.responsiblePersonOptions = [
      { id: 1, name: "Rahul Sharma" },
      { id: 2, name: "Priya Nair" },
      { id: 3, name: "Arjun Mehta" },
      { id: 4, name: "Neha Joshi" },
      { id: 5, name: "Sandeep Kumar" },
      { id: 6, name: "Anita Verma" },
      { id: 7, name: "Vikram Singh" },
      { id: 8, name: "Sneha Reddy" },
    ];
    this.lorDetails = [...this.sampleDetails];
    this.savedLorDetails = [...this.sampleDetails];
    this.lorDocumentDetails = [...this.sampleDocumentDetails];
  }

  onCancelLor(): void {
    this.lorDetails = [...this.savedLorDetails];
  }

  addNewDocumentLor(): void {
    if (!this.selectedDocument) return;

    const diap = this.sampleDocumentDetails.find(
      (d) => d.diapId === this.selectedDiapId,
    );

    if (!diap) return;

    if (this.isEditDocument && this.editingDocumentLor) {
      // UPDATE
      const doc = diap.documents.find(
        (d: any) => d.id === this.editingDocumentLor.documentId,
      );

      if (doc) {
        doc.name = this.selectedDocument;
      }

      this.isEditDocument = false;
      this.editingDocumentLor = null;
    } else {
      // PUSH NEW
      const newId =
        diap.documents.length > 0
          ? Math.max(...diap.documents.map((d: any) => d.id)) + 1
          : 1;

      diap.documents.push({
        id: newId,
        name: this.selectedDocument,
      });
    }
    this.selectedDocument = null;

    // Refresh grid
    this.openDocumentDialog({
      diapId: this.selectedDiapId,
      auditScopeName: this.selectedAuditScopeName,
    });
  }

  editDocuemntLor(row: any): void {
    this.isEditDocument = true;
    this.selectedDocument = row.document;
    this.editingDocumentLor = row;
  }

  deleteDocumentLor(row: any): void {
    const diap = this.sampleDocumentDetails.find(
      (d) => d.diapId === row.diapId,
    );

    if (!diap) return;

    diap.documents = diap.documents.filter((d: any) => d.id !== row.documentId);

    // Refresh grid
    this.openDocumentDialog({
      diapId: this.selectedDiapId,
      auditScopeName: this.selectedAuditScopeName,
    });
  }

  // getEngagementPlan(): void {
  //   this.isLoading = true;
  //   this.departmentAuditEngagementPlanService
  //     .getAllEngagementPlan()
  //     .pipe(
  //       finalize(() => {
  //         this.isLoading = false;
  //       }),
  //     )
  //     .subscribe({
  //       next: (response) => {
  //         this.engagementData = response;
  //         this.departmentRiskAssessmentService.getUserName(this.userId).subscribe((name) => {
  //           this.userName = name;
  //         });
  //       },
  //       error: (error) => {
  //         console.error("Failed to fetch assessments:", error);
  //       },
  //     });
  // }

  downloadFile(fileType: "PDF" | "Excel"): void {
    this.isLoading = true;
    const serviceCall =
      fileType === "PDF"
        ? this.engagementPlanSummaryService.exportPDF(this.userName)
        : this.engagementPlanSummaryService.exportExcel(this.userName);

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
