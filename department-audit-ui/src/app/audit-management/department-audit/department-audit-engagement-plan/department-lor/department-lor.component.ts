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
import { DepartmentLorService } from "./service/department-lor.service";


@Component({
  selector: "department-lor",
  templateUrl: "./department-lor.component.html",
  styleUrls: ["./department-lor.component.scss"],
})
export class DepartmentLorComponent implements OnInit {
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
  selectedDiapId: string = "";
  public selectedsNo: string = "";
  public showAddDialog: boolean = false;
  public selectedAuditScopeName: string = "";
  public isEditDocument: boolean = false;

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

  //lor values
  public selectedAuditScope: any = null;
  public selectedScopeRating: any = null;
  public selectedReferenceNumber: any = null;
  public selectedRemarks: any = null;
  public selectedResponsiblePerson: any = null;
  public selectedDueDate: any = null;

  //lor Document Value
  public selectedDocument: any = null;

  constructor(
    private ewsNotificationService: EwsNotificationService,
    private departmentLorService: DepartmentLorService,
    private departmentRiskAssessmentService: DepartmentRiskAssessmentService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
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
    let data = this.lorDetails;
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



  onTabSelect(event: any) {
    const index = event.index;
    this.selectedTabIndex = index;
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
}
