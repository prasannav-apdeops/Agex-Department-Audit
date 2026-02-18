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
import { DepartmentKickOffService } from "./service/department-kick-off.service";
import { DatePipe, Location } from "@angular/common";
import {
  DateRangePopupComponent,
  SelectionRange,
} from "@progress/kendo-angular-dateinputs";

@Component({
  selector: "department-kick-off",
  templateUrl: "./department-kick-off.component.html",
  styleUrls: ["./department-kick-off.component.scss"],
  providers: [DatePipe],
})
export class DepartmentKickOffComponent implements OnInit {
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
  public attendeesData: any[] = [];
  public filters: CompositeFilterDescriptor | null = null;
  public sortDescriptor: SortDescriptor[] = [];
  public viewMode: boolean = false;
  public isEdit: boolean = false;
  public range: SelectionRange = { start: null, end: null };
  public diapId: string = '';
  selectedTabIndex = 1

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
    private departmentKickOffService: DepartmentKickOffService,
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
    let data = this.attendeesData;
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

  onTabSelect(event: any) {
    const index = event.index;
    this.selectedTabIndex = index;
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

}
