import { Component, OnInit, ViewChild, HostListener, ViewContainerRef, Output, Input } from '@angular/core';
import { Router } from '@angular/router';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor } from '@progress/kendo-data-query';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { AuditService } from '../../services/audit.service';
import { RowArgs } from '@progress/kendo-angular-grid';
import { AuditTeam } from '../../models/audit-team';
import { EventEmitter } from '@angular/core';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-audit-team-history',
  templateUrl: './audit-team-history.component.html',
  styleUrls: ['./audit-team-history.component.scss']
})

export class AuditTeamHistoryComponent implements OnInit {
  // @ViewChild(AuditTeamHistoryComponent) auditTeamHistoryComponent: AuditTeamHistoryComponent;
  @Output() saveCompleted = new EventEmitter<void>();
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  @Input() alreadySelectedRow=[];
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public levelGridData: AuditTeam[];
  public loading: boolean = false;
  public minGridHeight = "125px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public exportDisable = true;
  public levelText: any;
  public rowSelection: any[] = [];
  // public rowSelectionKey = 'auditorSrNo'
  public disBtn: boolean = true;
  public isEditable: boolean = false;
  public selectedItems: any[] = [];
  public lastSavedSelection: any[] = [];
  public indivualApSrNo: any;
  
  isAuditMakerR: boolean = false;
  isAuditMakerW: boolean = false;

  isAuditCheckerR: boolean = false;
  isAuditCheckerW: boolean = false;
  public disSave: boolean = false;

  constructor(
    private ewsNotificationService: EwsNotificationService, private auditService: AuditService) {
    this.getScreenSize();
    this.indivualApSrNo = this.auditService.individualAuditPlan.srNo;
  }

  ngOnInit() {
    this.loadAuditTeam();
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

  loadAuditTeam(): void {
    this.loading = true;
    this.auditService.getAuditTeam(this.indivualApSrNo).subscribe(
      res => {
        this.levelGridData = res.result.map(row => ({
          ...row,
          isEdited: false // adding to track if the row has been modified
        }));
        this.loading = false;
        this.lastSavedSelection = this.levelGridData.filter(row =>
          row.roleAssigned === 'Y' || row.roleAssigned === 'N'
        );
        this.alreadySelectedUser()
      },
      (err) => {
          this.loading = false;
          console.error('Failed to load AuditTeam:', err?.error?.errorMsg);
          this.ewsNotificationService.showErrorNotification("Failed to load Audit Team details: "+err?.error?.errorMsg);
      }
    );
  }
public alreadySelectedUser(){
  this.rowSelection=this.levelGridData.filter(row =>
          row.roleAssigned === 'Y' 
        );
}
   public rowSelectionKey(context: RowArgs): string {
    return context.dataItem;
  }

  public selectionChange(event: any): void {
     // First, add only valid selectable rows
    this.rowSelection = event.filter((row: any) => {
      if (!this.isRowSelectable(row)) {
        this.ewsNotificationService.showErrorNotification("Role is required to select this row.");
        return false; // remove from rowSelection
      }
      return true;
    });

   if (this.rowSelection.length <= 0) {
      this.disBtn = true;
    }else if (this.rowSelection.length > 0) {
      this.disBtn = false;
    }
  }

  public isRowSelectable = (row: any): boolean => {
    return row.engagementRole && row.engagementRole.trim() !== '';
  };

  public onFilterChange(event) {
    this.filters = event;
  }

  public onSortChange(event) {
    this.sortDescriptor = event;
  }

  onCancel() {
    this.isEditable = false;
    this.rowSelection = []
    this.alreadySelectedUser();
    this.disBtn = true;
  }

  onEdit() {
    this.isEditable = true;
    this.rowSelection = []
  }

  saveAT() {
    this.disSave = true;
    this.loading = true;
    const editedRows = this.levelGridData.filter(row => row.isEdited);

    if (editedRows.length === 0) {
      this.ewsNotificationService.showErrorNotification("No changes to save.");
      this.loading = false;
      this.disSave = false;
      return;
    }
    const payload = editedRows.map((item, index) => ({
      srNo: item.srNo,
      auditorId: item.auditorSrNo,
      engagementRole: item.engagementRole,
      individualAuditPlan: {
        srNo: this.indivualApSrNo
      }
    }));
    
    this.auditService.saveAuditTeam(payload).subscribe(
      res => {
        this.ewsNotificationService.showNotification("Audit Team details saved successfully");
        this.isEditable = false;
        this.disSave = false;
        // Clear edit flags
        // this.levelGridData = res.result.forEach(row => row.isEdited = false);
        this.loadAuditTeam();
      }, 
      err => {
        this.disSave = false;
        this.loading = false;
        console.error('Failed to save Milestone details:', err);
        this.ewsNotificationService.showErrorNotification("Failed to save Audit Team details");
      }
    );
  }

  onAssign() {
    this.disSave = true;
    this.loading = true;

    if (this.rowSelection.length === 0) {
      this.ewsNotificationService.showErrorNotification("No rows selected to assign.");
      this.disSave = false;
      this.loading = false;
      return;
    }

    const currentlySelectedMap = new Map(this.rowSelection.map(row => [row.srNo, row]));

    // Get rows that were previously selected but now unselected
    const updatedRows = this.lastSavedSelection
      .filter(row => !currentlySelectedMap.has(row.srNo))
      .map(row => ({
        ...row,
        roleAssigned: 'N'  // Unselected → set to 'N'
      }));

    // Get currently selected rows with roleAssigned = 'Y'
    const newAssignments = this.rowSelection.map(row => ({
      ...row,
      roleAssigned: 'Y'  // Selected → set to 'Y'
    }));

    const payload = [...newAssignments, ...updatedRows];

    const finalPayload = payload.map((item, index) => ({
      srNo: item.srNo,
      auditorId: item.auditorSrNo,
      engagementRole: item.engagementRole,
      roleAssigned: item.roleAssigned,
      individualAuditPlan: {
        srNo: this.indivualApSrNo
      }
    }));

    this.auditService.saveAuditTeam(finalPayload).subscribe(
      res => {
        this.ewsNotificationService.showNotification("Audit Team details assigned successfully");
        this.disSave = false;
        // Clear edit flags
        // this.levelGridData = res.result.forEach(row => row.isEdited = false);
        this.loadAuditTeam();
        this.saveCompleted.emit();
        this.isEditable = false;
        // this.loading = false;
      }, 
      err => {
        this.loading = false;
        this.disSave = false;
        console.error('Failed to save Milestone details:', err);
        this.ewsNotificationService.showErrorNotification("Failed to save Audit Team details");
      }
    );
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
