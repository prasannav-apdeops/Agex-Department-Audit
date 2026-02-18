import { Component, OnInit, ViewChild, HostListener, ViewContainerRef } from '@angular/core';
import { Router } from '@angular/router';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor } from '@progress/kendo-data-query';
import { MasterManagementService } from '../../service/master-management.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
@Component({
  selector: 'grc-level-history',
  templateUrl: './level-history.component.html',
  styleUrls: ['./level-history.component.scss']
})
export class LevelHistoryComponent implements OnInit {
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public levelGridData = [];
  public loading: boolean = false;
  public minGridHeight = "125px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public exportDisable = true;
  public levelText: any;
  constructor(
    private ewsNotificationService: EwsNotificationService,
    private masterManagementService: MasterManagementService) {
    this.getScreenSize();
  }

  ngOnInit() {
    this.loadFindLevel();
    this.hasWritePermission();
  }

  public hasWriteAccess: boolean = false;
  public hasWritePermission() {
    let roles = ["ADMO_ROLE_ORG_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  loadFindLevel(): void {
    this.masterManagementService.levelHitoryDetails.pipe(take(1)).subscribe({
      next: (response) => {
        if (response) {
          this.loadLevelHistory(response)
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      }
    });
  }




  private loadLevelHistory(response: any): void {
    console.log('response:', response);
    const apiCalls = {
      'dg-level-grid': this.masterManagementService.getHistoryDGLevel(response.levelDetails.organizationId),
      'dg-office-level-grid': this.masterManagementService.getHistoryDGOfficeLevel(response.levelDetails.organizationId),
      'sector-level-grid': this.masterManagementService.getHistorySectorLevel(response.levelDetails.organizationId),
      'department-level-grid': this.masterManagementService.getHistoryDepartmentLevel(response.levelDetails.organizationId),
      'unit-level-grid': this.masterManagementService.getHistoryUnitLevel(response.levelDetails.organizationId),
      'section-level-grid': this.masterManagementService.getHistorySectionLevel(response.levelDetails.organizationId),
    };
    const apiCall = apiCalls[response.level];
    if (apiCall) {
      this.fetchLevelData(apiCall);
      console.log("sl")
    } else {
      console.error('Unknown level:', response.level);
    }
  }

  private fetchLevelData(apiCall: Observable<any>): void {
    this.loading = true;
    apiCall.subscribe({
      next: (response) => {
        if (response.status === "Success") {
          console.log(response)
          this.levelGridData = response?.result;
          this.loading = false;
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.loading = false;
      }
    });
  }

  public onFilterChange(event) {
    this.filters = event;
  }

  public onSortChange(event) {
    this.sortDescriptor = event;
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
