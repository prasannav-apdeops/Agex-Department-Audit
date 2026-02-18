import { Component, EventEmitter, HostListener, OnInit, Output, ViewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AuditService } from 'src/app/audit-management/services/audit.service';

@Component({
  selector: 'grc-man-day-panel',
  templateUrl: './man-day-panel.component.html',
  styleUrls: ['./man-day-panel.component.scss'],
  providers: [DatePipe]
})
export class ManDayPanelComponent {
  public breakupTypes = [
    { text: 'Stage Wise Break-Up Of Man-Days', value: 'Stage Wise Break-Up Of Man-Days', valid: true },
    { text: 'Man-Days Available Per Resource (In-House)', value: 'Man-Days Available Per Resource (In-House)', valid: false },
    { text: 'Resource Wise Break-Up Of Man-Days', value: 'Resource Wise Break-Up Of Man-Days', valid: false },


  ];
  public showStgWise: boolean = false;
  @Output() bos_status= new EventEmitter<any>();
  public showInHouse: boolean = false;
  public showResourceWise: boolean = false;
  public selectedBreakup = 'Stage Wise Break-Up Of Man-Days';
  auditPlanSrNo: any;
  stagewiseTotalStageValue: any=0;


  constructor(private auditService: AuditService,) {

  }

  ngOnInit(): void {
    this.onChange(this.selectedBreakup);
  }

  onChange(value: any) {
    if (value == 'Stage Wise Break-Up Of Man-Days') {
      this.showStgWise = true;
      this.showInHouse = false;
      this.showResourceWise = false;
    } else if (value == 'Man-Days Available Per Resource (In-House)') {
      this.showStgWise = false;
      this.showInHouse = true;
      this.showResourceWise = false;
    } else if (value == 'Resource Wise Break-Up Of Man-Days') {
      this.showStgWise = false;
      this.showInHouse = false;
      this.showResourceWise = true;
    }
  }
  dropdownCheck(status) {
    if (status <= 0) {

      this.breakupTypes.map((ele, index) => {
        if (index > 0) {
          ele.valid = false;
        }
      })
    }
    if (status > 0) {
      this.breakupTypes.map((ele, index) => {
        if (index <= 1) {
          ele.valid = true;
        }
        if (index > 1) {
          ele.valid = false;
        }
      })
      this.callRemainingDays()
    }
  }
  public itemDisabled(itemArgs: { dataItem: any; index: number }) {
    return !itemArgs.dataItem.valid;
  }
  callRemainingDays() {
    this.auditPlanSrNo = this.auditService.auditPlan.srNo;
    // remainingManDays/
    this.auditService.getStgWiseBrkpTotal(this.auditPlanSrNo).subscribe(
      res => {
this.stagewiseTotalStageValue=res?.result?.stagewiseTotalStageValue;
this.bos_status.emit({stage:this.stagewiseTotalStageValue,status:true})
        if (res?.result && res?.result?.remainingManDays > 0) {
          this.breakupTypes.map((ele, index) => {
            ele.valid = true;
          })
        } else if (res?.result && res?.result?.remainingManDays <= 0) {
          this.breakupTypes.map((ele, index) => {
            if (index == 2) {
              ele.valid = false;
            }
          })
        }
      })
  }
}



