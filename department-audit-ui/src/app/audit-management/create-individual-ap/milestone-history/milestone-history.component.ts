import { Component, OnInit, ViewChild, HostListener, ViewContainerRef, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor } from '@progress/kendo-data-query';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { AuditService } from '../../services/audit.service';
import { RowArgs } from '@progress/kendo-angular-grid';
import { UntypedFormArray, UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { dateRangeValidator } from '../../validators/date-range-validator';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-milestone-history',
  templateUrl: './milestone-history.component.html',
  styleUrls: ['./milestone-history.component.scss']
})
export class MilestoneHistoryComponent implements OnInit {
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @Output() saveCompleted = new EventEmitter<void>();
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public levelGridData = [];
  public loading: boolean = false;
  public minGridHeight = "125px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public exportDisable = true;
  public levelText: any;
  public rowSelection: any[] = [];
  public isEditable: boolean = false;
  public minD: Date = new Date();
  public maxD: Date = new Date();

  fy: any = null; // fiscal year
  quarters: any = null; // allowed quarters (e.g., from backend)
  allowedMonths: number[] = [];

  public formArray: UntypedFormArray;

  public indivualApSrNo: any;
  public isIAPidExist: boolean = false;

  isAuditMakerR: boolean = false;
  isAuditMakerW: boolean = false;

  isAuditCheckerR: boolean = false;
  isAuditCheckerW: boolean = false;
  public disSave: boolean = false;

  constructor(
    private ewsNotificationService: EwsNotificationService, private auditService: AuditService, private fb: UntypedFormBuilder) {
    this.getScreenSize();
    this.formArray = this.fb.array([]);
    this.indivualApSrNo = this.auditService.individualAuditPlan.srNo;
    this.minD = new Date(this.auditService.individualAuditPlan.fromDate);
    this.maxD = new Date(this.auditService.individualAuditPlan.toDate);
    if(this.auditService.isIapExist) {
      this.isIAPidExist = true;
    } else {
      this.isIAPidExist = false;
    }
  }

  ngOnInit() {
    this.loadMileStone();
    this.quarters = this.auditService.individualAuditPlan.financialPeriod;
    this.fy = this.auditService.individualAuditPlan.fy;
    this.fy = +this.fy; // change into number instead of string
    this.allowedMonths = this.getAllowedMonthsFromQuarters(this.quarters);
    this.enableRoles();
  }
    
  public enableRoles() {
    let mk_R = ["ROLE_RCM_R_MAKER_ERM"];
    let mk_W = ["ROLE_RCM_W_MAKER_ERM"];
    let ch_R = ["ROLE_RCM_R_APPROVER_ERM"];// Approver
    let ch_W = ["ROLE_RCM_W_APPROVER_ERM"];
    this.isAuditMakerR = new JwtTokenService().hasRoles(mk_R);
    this.isAuditMakerW = new JwtTokenService().hasRoles(mk_W);
    this.isAuditCheckerR = new JwtTokenService().hasRoles(ch_R);
    this.isAuditCheckerW = new JwtTokenService().hasRoles(ch_W);
  }

  parseISOToLocal(dateStr: string | null): Date | null {
    return dateStr ? new Date(dateStr) : null;
  }

  loadMileStone(): void {
    this.loading = true;
    this.auditService.getMileStone(this.indivualApSrNo).subscribe(
      res => {
      this.levelGridData = res.result;
        // Populate FormArray
      this.formArray.clear();

      this.levelGridData.forEach((item) => {
        this.formArray.push(
          this.fb.group({
            plannedTimeline: [this.parseISOToLocal(item.plannedTimeline)],
            actualTimeline: [this.parseISOToLocal(item.actualTimeline)],
            remarks: [item.remarks || '']
          },{ validators: dateRangeValidator('plannedTimeline', 'actualTimeline') })
        );
      });
      this.loading = false;
      },
      (err) => {
          this.loading = false;
          console.error('Failed to load MileStone:', err);
          this.ewsNotificationService.showErrorNotification("Failed to load MileStone details");
      }
    );
  }

  // public onFilterChange(event) {
  //   this.filters = event;
  // }

  // public onSortChange(event) {
  //   this.sortDescriptor = event;
  // }

  onCancel() {
    this.isEditable = false;
  }

  formatDate(date: Date | string): string | null {
    if (!date) return null;
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`; // Returns the correct local date
  }

  validateMilestoneDates(): boolean {
    const fromDate = new Date(this.auditService.individualAuditPlan.fromDate);

    for (let i = 0; i < this.formArray.length; i++) {
      const group = this.formArray.at(i);
      const plannedDate: Date = group.get('plannedTimeline')?.value;
      const actualDate: Date = group.get('actualTimeline')?.value;

      // Validate Planned Timeline
      if (plannedDate) {
        if (i === 0 && plannedDate < fromDate) {
          this.ewsNotificationService.showErrorNotification(
            `First milestone's planned date cannot be before Audit Plan From Date (${fromDate.toDateString()}).`
          );
          return false;
        }

        if (i > 0) {
          const prevPlanned = this.formArray.at(i - 1).get('plannedTimeline')?.value;
          if (prevPlanned && plannedDate < prevPlanned) {
            this.ewsNotificationService.showErrorNotification(
              `Milestone Sr.No ${i + 1} planned date cannot be before Milestone Sr.No ${i} planned date`
            );
            return false;
          }
        }
      }

      // Validate Actual Timeline
        // if (actualDate && i > 0) {
        //   const prevActual = this.formArray.at(i - 1).get('actualTimeline')?.value;
        //   if (prevActual && actualDate > prevActual) {
        //     this.ewsNotificationService.showErrorNotification(
        //       `Milestone ${i + 1}'s actual date cannot be after Milestone ${i}'s actual date`
        //     );
        //     return false;
        //   }
        // }
    }

    return true;
  }



  saveMilestone() {
    this.disSave = true;
    // Validate sequence before proceeding
    if (!this.validateMilestoneDates()) {
      this.disSave = false;
      this.loading = false;
      return;
    }
    this.loading = true;
    const transformedData = this.formArray.controls.map((control, index) => {
    const formValue = control.value;
    const original = this.levelGridData[index];

    return {
      plannedTimeline: this.formatDate(formValue.plannedTimeline),
      actualTimeline: this.formatDate(formValue.actualTimeline),
      status: original.status !== undefined ? original.status : null,
      remarks: original.remarks !== undefined ? original.remarks : null,
      milestoneDescription: original.milestoneDescription,
      milestoneDescId: original.milestoneDescId,
      individualAuditPlan: {
        srNo: this.indivualApSrNo
      },
      id: original.id !== undefined ? original.id : null,
    };
  });

  console.log(transformedData);

  this.auditService.saveMileStone(transformedData).subscribe(
    res => {
      this.isEditable = false;
      if(this.isIAPidExist) {
        this.ewsNotificationService.showNotification("Milestone details saved successfully");
      } else {
        this.ewsNotificationService.showNotification("Individual Audit Plan created successfully");
      }
      this.loadMileStone();
      this.saveCompleted.emit();
      this.disSave = false;
    }, 
    err => {
      this.disSave = false;
      this.loading = false;
      console.error('Failed to save Milestone details:', err);
      this.ewsNotificationService.showErrorNotification("Failed to save Milestone details");
    }
  );
}


  onEdit() {
    this.isEditable = true;
  }

  // onDateChange(dataItem: any) {
  //   if(dataItem.plannedTimeline == null && dataItem.actualTimeline == null) {
  //     dataItem.status = 'Not-Started';
  //   } else if(dataItem.plannedTimeline != null && dataItem.actualTimeline == null) {
  //     dataItem.status = 'In-Progress';
  //   } else if(dataItem.plannedTimeline == null && dataItem.actualTimeline != null) {
  //     dataItem.status = 'In-Progress';
  //   }else if(dataItem.plannedTimeline != null && dataItem.actualTimeline != null) {
  //     dataItem.status = 'Completed';
  //   }
  // }
  onDateChange(index: number) {
    const group = this.formArray.at(index);
    const planned = group.get('plannedTimeline')?.value;
    const actual = group.get('actualTimeline')?.value;

    // if (!planned && !actual) {
    //   this.levelGridData[index].status = 'Not-Started';
    // } else
    if ((planned && !actual) || (!planned && actual)) {
      this.levelGridData[index].status = 'Not Started';
      // this.levelGridData[index].status = 'In-Progress';
    } else if (planned && actual) {
      this.levelGridData[index].status = 'Completed';
    }

    // Trigger validation check
    group.updateValueAndValidity();
  }



  getAllowedMonthsFromQuarters(qtrs: string): number[] {
      const quarterMap: { [key: string]: number[] } = {
        Q1: [3, 4, 5],   // Apr, May, Jun
        Q2: [6, 7, 8],   // Jul, Aug, Sep
        Q3: [9, 10, 11], // Oct, Nov, Dec
        Q4: [0, 1, 2],   // Jan, Feb, Mar (next calendar year)
      };

      const selectedQuarters = qtrs.split(',').map(q => q.trim());
      const result: number[] = [];

      selectedQuarters.forEach(q => {
        if (quarterMap[q]) {
          result.push(...quarterMap[q]);
        }
      });

      return result;
    }

    isDateDisabled = (date: Date): boolean => {
      const startFY = this.fy;
      const endFY = this.fy + 1;

      const isInFY =
        (date.getFullYear() === startFY && date.getMonth() >= 3) || // Apr–Dec 2025
        (date.getFullYear() === endFY && date.getMonth() <= 2);     // Jan–Mar 2026

      if (!isInFY) return true;

      const allowed = this.allowedMonths.includes(date.getMonth());
      return !allowed; // disable if not in allowed months
    };

    get firstAllowedDate(): Date | null {
      if (!this.allowedMonths || this.allowedMonths.length === 0) return null;

      // Find earliest allowed month
      const earliestMonth = Math.min(...this.allowedMonths);

      // If earliest month is in Q4 (Jan, Feb, Mar), it's in next calendar year
      const year = earliestMonth >= 0 && earliestMonth <= 2 ? this.fy + 1 : this.fy;

      return new Date(year, earliestMonth, 1);
    }

  /**show tooltip**/
  public showTooltip(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir.toggle(element);
    } else {
      this.tooltipDir.hide();
    }
  }

  public sort: SortDescriptor[] = [{
    field: 'riskId',
    dir: 'desc'
  }];

  /**changes the grid width based on screen size**/
  @HostListener('window:resize', ['$event'])
  public getScreenSize() {
    let width = window.innerWidth;
    this.maxGridWidth = width - 100 + "px";
  }

}
