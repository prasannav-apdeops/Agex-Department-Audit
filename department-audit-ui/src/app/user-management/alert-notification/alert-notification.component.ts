import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { DataBindingDirective, GridComponent, RowArgs } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { JwtTokenService } from '../../services/jwt-token.service';
import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { Router } from '@angular/router';
import { EwsNotificationService } from '../../services/ews-notification.service';
import { DatePipe } from '@angular/common';
import { saveAs } from '@progress/kendo-file-saver';
import { OrganizationService } from '../services/organization.service';
import { NotificationDetails } from 'src/app/user-management/models/notification'
// import { CnfgMenu } from '../user-management/models/cnfg-menu';
@Component({
  selector: 'grc-alert-notification',
  templateUrl: './alert-notification.component.html',
  styleUrls: ['./alert-notification.component.scss'],
  providers: [DatePipe]
})
export class AlertNotificationComponent implements OnInit {

  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public gridData: any[] = [];
  public gridView: any[];
  public loading: boolean = false;
  public minGridHeight = "250px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public isNotificationBtn: boolean = false;
  public hasWriteAccess: boolean = false;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public filters: CompositeFilterDescriptor;
  public today = new Date();
  public profileName: any;
  public sortDescriptor: Array<SortDescriptor>;
  public rowSelection: any[] = [];
  public isNotification = false;
  public notificationContent: any;
  public isLoading = false;
  public isDeleteBtn = false;
  public isDeleteNotification = false;
  public selectedRows: any = [];
  public itRiskManagement: [] = [];
  public policyManagement: any[] = [];
  public isDownload = true;
  public selectionITRisk: string;
  public selectionPolicy: string;
  public ITRiskArray: any = [];
  public policyArray: any = [];
  public selectionRowList: any;

  constructor(
    private organization: OrganizationService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router, private datePipe: DatePipe) {
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }

  ngOnInit(): void {
    this.hasWritePermission();
    this.profileName = sessionStorage.getItem("username");
    this.getAllNotification();
  }

  getAllNotification(): void {
    this.isLoading = true;
    this.organization.alterNotification().subscribe((res: any) => {
      this.selectedRows = [];
      this.rowSelection = [];
      this.ITRiskArray = [];
      this.policyArray = [];
      this.selectionITRisk = '';
      this.selectionPolicy = '';
      this.itRiskManagement = res.result;
      this.isDownload = this.gridData.length > 0 ? false : true;
      this.isLoading = false;
      this.isNotificationBtn = false;
      this.getAllNotificationPolicy();
    },
      err => {
        this.loadingFalse();
      },
      () => {
        this.loadingFalse();
      });
  }

  getAllNotificationPolicy(): void {
    this.isLoading = true;
    this.organization.alterNotificationPolicy().subscribe((res: any) => {
      this.selectedRows = [];
      this.rowSelection = [];
      this.policyManagement = res.filter((res: any) => res.deleteFlag != 'Y');
      this.policyManagement.forEach((element:any,index:any)=>{
        this.policyManagement[index].notificationDate=this.datePipe.transform(element.notificationDate, 'dd-MM-yyyy');
        this.policyManagement[index].notificationResponseDueDate = this.datePipe.transform(new Date(element.notificationResponseDueDate), 'dd-MM-yyyy');
      })
      this.gridData = [...this.itRiskManagement, ...this.policyManagement];
      this.isDownload = this.gridData.length > 0 ? false : true;
      this.isNotificationBtn = false;
      this.isLoading = false;
      this.isNotificationBtn = false;
    },
      err => {
        this.loadingFalse();
      },
      () => {
        this.loadingFalse();
      });
  }

  public viewHandler(data: any): void {
    this.notificationContent = '';
    this.isLoading = true;
    this.isNotification = false;
    if (data.notificationType === 'IT Risk Management') {
      this.templateViewITRisk(data)
    } else {
      this.templateViewPolicy(data)
    }
  }

  public templateViewPolicy(data: any): void {
    this.organization.templateViewPolicy(data.notificationId).subscribe((res: any) => {
      this.notificationContent = res.html;
      this.showTempateNotification();
    },
      err => {
        this.loadingFalse();
      },
      () => {
        this.loadingFalse();
      });
  }

  public showTempateNotification(): void {
    this.isLoading = false;
    this.isNotification = true;
  }
  public templateViewITRisk(data: any): void {
    this.organization.alterNotificationID(data.notificationId).subscribe((res: any) => {
      this.notificationContent = res.result.notificationMessage;
      this.showTempateNotification();
    },
      err => {
        this.loadingFalse();
      },
      () => {
        this.loadingFalse();
      });
  }

  loadingFalse(): void {
    this.isLoading = false;
    this.minGridHeight = "120px";
  }

  public deleteNotification(rowSelection: any): void {
    this.isDeleteNotification = true;
  }
  public readNotification(flag: string): void {
    this.readUnReadMailITRiskPolicy(flag)
  }

  public readUnReadMailITRiskPolicy(flag: any): void {
    this.rowSelection = this.rowSelection.filter((item) => this.rowSelection.includes(item));
    let rowSelection= [...this.rowSelection];
    this.selectionRowList = rowSelection;
    this.selectionRowList.forEach((element:any) => {
      if (element.notificationType === 'IT Risk Management') {
        this.selectionITRisk = element.notificationType;
      } else {
        this.selectionPolicy = element.notificationType;
      }
    });
    if (this.selectionITRisk == 'IT Risk Management') {
      this.ITRiskArray.forEach((element: any, index: any) => {
        this.ITRiskArray[index].readFlag = flag;
      });
      const finalITRisk = this.ITRiskArray.filter(c => this.selectionRowList.some((itRisk:any) => itRisk.notificationId === c.notificationId));
      this.readNotificatonControlITRisk(finalITRisk);
    } if (this.selectionPolicy == 'Policy') {
      this.policyArray.forEach((element: any, index: any) => {
        this.policyArray[index].readFlag = flag;
      });
      const finalPolicy = this.policyArray.filter(c => this.selectionRowList.some((policy:any) => policy.notificationId === c.notificationId));
      this.readNotificatonControlPolicy(finalPolicy);
    }
  }

  public importantUnImportantITRiskPolicy(flag: any): void {
    this.rowSelection = this.rowSelection.filter((item) => this.rowSelection.includes(item));
    let rowSelection= [...this.rowSelection];
    this.selectionRowList = rowSelection;
    this.selectionRowList.forEach((element:any) => {
      if (element.notificationType === 'IT Risk Management') {
        this.selectionITRisk = element.notificationType;
      } else {
        this.selectionPolicy = element.notificationType;
      }
    });
    if (this.selectionITRisk == 'IT Risk Management') {
      this.ITRiskArray.forEach((element: any, index: any) => {
        this.ITRiskArray[index].priorityFlag = flag;
      });
      const finalITRisk = this.ITRiskArray.filter(c => this.selectionRowList.some((itRisk:any) => itRisk.notificationId === c.notificationId));
      this.importantNotificationITRisk(finalITRisk);
    } if (this.selectionPolicy == 'Policy') {
      this.policyArray.forEach((element: any, index: any) => {
        this.policyArray[index].priorityFlag = flag;
      });
      const finalPolicy = this.policyArray.filter(c => this.selectionRowList.some((policy:any) => policy.notificationId === c.notificationId));
      this.importantNotificationPolicy(finalPolicy);
    }
  }

  public onSelectedKeysChange(): void {
    this.rowSelection.forEach((element) => {
      if (element.notificationType === 'IT Risk Management') {
        let itRiskManagement = this.gridData.find((notification: any) => notification.notificationId === element.notificationId);
        let json = {
          notificationId: itRiskManagement.notificationId
        }
        this.ITRiskArray.push(json);
      } else {
        let policyID = this.gridData.find((notification: any) => notification.notificationId === element.notificationId);
        let json = {
          notificationId: policyID.notificationId
        }
        this.policyArray.push(json);
      }
    });
    if (this.rowSelection.length > 0) {
      this.isNotificationBtn = true;
    } else {
      this.selectedRows = [];
      this.rowSelection = [];
      this.gridData = this.selectedRows;
      this.getAllNotification();
      this.isNotificationBtn = false;
      this.isLoading = true;
    }
  }

  public importantNotification(flag: string) {
    this.importantUnImportantITRiskPolicy(flag)
  }

  public importantNotificationITRisk(itRisk: any) {
    this.isLoading = true;
    let uniqueArrayITRisk = Array.from(new Map(itRisk.map(obj => [obj.notificationId, obj])).values());
    this.organization.alertNotificationImportant(uniqueArrayITRisk).subscribe((res: any) => {
      this.getAllNotification();
    },
      err => {
        this.isLoading = false;
      },
    );
  }
  public importantNotificationPolicy(policy: any) {
    this.isLoading = true;
    let uniqueArrayPolicy = Array.from(new Map(policy.map(obj => [obj.notificationId, obj])).values());
    this.organization.importantNotificationPolicy(uniqueArrayPolicy).subscribe((res: any) => {
      this.getAllNotification();
    },
      err => {
        this.isLoading = false;
      },
    );
  }

  public readNotificatonControlITRisk(itrisk: any) {
    this.isLoading = true;
    let uniqueArrayITRisk = Array.from(new Map(itrisk.map(obj => [obj.notificationId, obj])).values());
    this.organization.alertNotificationRead(uniqueArrayITRisk).subscribe((res: any) => {
      this.getAllNotification();
    },
      err => {
        this.isLoading = false;
        this.ewsNotificationService.showErrorNotification("Error while removing Alert");
      },
    );
  }
  public readNotificatonControlPolicy(policy: any) {
    this.isLoading = true;
    let uniqueArrayPolicy = Array.from(new Map(policy.map(obj => [obj.notificationId, obj])).values());
    this.organization.alertNotificationReadPolicy(uniqueArrayPolicy).subscribe((res: any) => {
      this.getAllNotification();
    },
      err => {
        this.isLoading = false;
        this.ewsNotificationService.showErrorNotification("Error while removing Alert");
      },
    );
  }

  public deleteBatchConfirmationDialogAction(action): void {
    if (action == "yes") {
      this.deleteITRiskPolicy();
    }else{
      this.closeDelete();
    }
  }

  public closeDelete(): void {
    this.isDeleteNotification = false;
    this.getAllNotification();
  }

  public deleteITRiskPolicy(): void {

    this.rowSelection = this.rowSelection.filter((item) => this.rowSelection.includes(item));
    let rowSelection= [...this.rowSelection];
    this.selectionRowList = rowSelection;
    this.selectionRowList.forEach((element:any) => {
      if (element.notificationType === 'IT Risk Management') {
        this.selectionITRisk = element.notificationType;
      } else {
        this.selectionPolicy = element.notificationType;
      }
    });
    if (this.selectionITRisk == 'IT Risk Management') {
      let itRiskNotification = [];
      let finalITRisk = this.ITRiskArray.filter((deleteITRisk:any) => this.selectionRowList.some((itRisk:any) => itRisk.notificationId === deleteITRisk.notificationId));
      finalITRisk.forEach((element:any) => {
        itRiskNotification.push(element.notificationId)
      });
      this.deleteITRisk(itRiskNotification);
    } if (this.selectionPolicy == 'Policy') {
      const finalPolicy = this.policyArray.filter(c => this.selectionRowList.some((policy:any) => policy.notificationId === c.notificationId));
      this.deletePolicy(finalPolicy);
    }
  }

  
  public deletePolicy(policy: any): void {
    this.isLoading = true;
    const uniqueArrayITRisk = Array.from(new Map(policy.map((obj:any) => [obj.notificationId, obj])).values());
    this.isDeleteBtn = true;
    this.organization.alterNotificationPolicyDelete(uniqueArrayITRisk).subscribe((res: any) => {
      this.ewsNotificationService.showNotification(this.organization.getLangVal('notification.delete'));
      this.isDeleteNotification = false;
      this.getAllNotification();
      this.isDeleteBtn = false;
    },
      err => {
        this.isLoading = false;
        this.isDeleteBtn = false;
        this.ewsNotificationService.showErrorNotification("Error while removing Alert");
      },
    );
  }
  public deleteITRisk(itRisk: any): void {
    this.isLoading = true;
    this.isDeleteBtn = true;
    let uniqueArrayITRisk = Array.from(new Map(itRisk.map((obj:any) => [obj.notificationId, obj])).values());
    let itRiskDelete = [];
    uniqueArrayITRisk.forEach((element:any)=>{
      itRiskDelete.push(element.notificationId);
    })
    this.organization.alertNotificationRemove(uniqueArrayITRisk).subscribe((res: any) => {
      this.ewsNotificationService.showNotification(this.organization.getLangVal('notification.delete'));
      this.isDeleteNotification = false;
      this.getAllNotification();
      this.isDeleteBtn = false;
    },
      err => {
        this.isLoading = false;
        this.isDeleteBtn = false;
        this.ewsNotificationService.showErrorNotification("Error while removing Alert");
      },
    );
  }


  public closeDialogTemplate(): void {
    this.isNotification = false;
  }

  /**changes the grid width based on screen size**/
  @HostListener('window:resize', ['$event'])
  public getScreenSize(_event?) {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }

  public onFilter(inputValue: string): void {
    this.gridData = process(this.gridData, {
      filter: {
        logic: "or",
        filters: [
          {
            field: 'controlId',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'controlName',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'controlDesc',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'controlType',
            operator: 'contains',
            value: inputValue
          }
        ],
      }
    }).data;
    this.dataBinding.skip = 0;
  }

  public hasWritePermission() {
    let roles = ["ROLE_POLICY_REGISTER_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public sort: SortDescriptor[] = [{
    field: 'controlId',
    dir: 'desc'
  }];

  public onExportItemClick(item): void {
    this.selectedRows = [];
    if (this.rowSelection.length > 0) {
      this.rowSelection.forEach(id => {
        let risk = this.gridData.find(p => p.policyId === id.policyId);
        if (risk) {
          this.selectedRows.push(risk);
        }
      });
      if (item.text == 'PDF') {
        this.gridData = this.selectedRows;
        this.gridComponent.saveAsPDF();
      } else if (item.text == 'Excel') {
        this.gridData = this.selectedRows;
        this.gridComponent.saveAsExcel();
      }
    } else {
      if (item.text == 'PDF') {
        this.gridComponent.saveAsPDF();
      } else if (item.text == 'Excel') {
        this.gridComponent.saveAsExcel();
      }
    }
  }

  /**adds all pages data in exported excel**/
  public allData(): ExcelExportData {
    console.log('result', this.gridData)
    const result: ExcelExportData = {
      data: process(this.gridData,
        {
          filter: this.filters,
          sort: this.sortDescriptor
        }
      ).data
    };
    return result;

  }

  /**called whenever filter is applied on grid 
  * and returns all filter descriptors**/
  public onFilterChange(event): void {
    this.filters = event;
  }

  /**called whenever sorting is applied on grid 
 * and returns all SortDescriptor array**/
  public onSortChange(event): void {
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

  /**For Arabic Export Content**/
  updateLang(langKey) {
    return this.organization.getLangVal(langKey);
  }
  get headerImageUrl(): string {
    return 'assets/images/EFG.png' + '?timestamp=' + Date.now();
  }
  public onExcelExport(args: any): void {
    args.preventDefault();
    const workbook = args.workbook;
    const rows = workbook.sheets[0].rows;
    const newDate = Date.now()
    const datewithTime = this.datePipe.transform(newDate, 'dd-MM-yyyy H:mm');
    const profileAndDate = `Report Fetched By: ${this.profileName}\nReport Created On: ${datewithTime}`;
    rows.unshift({
      cells: [
        // Spanned header cell
        {
          value: 'EFG-HERMES',
          colSpan: 2,
          color: 'black',
          textAlign: 'left',
          fontSize: 18,
          bold: true,
        },
        {
          value: 'Notification Report',
          colSpan: 2,
          color: 'black',
          textAlign: 'center',
          fontSize: 18,
          bold: true,
        }, {
          value: profileAndDate,
          colSpan: 2,
          color: 'black',
          textAlign: 'right',
          fontSize: 16,
          bold: true,
          wrap: true,
        },
      ],
      height: 50,
    });
    workbook.sheets[0].rows = [...workbook.sheets[0].rows,];
    new Workbook(workbook).toDataURL().then((dataUrl: string) => {
      saveAs(dataUrl, `Notification Report list.xlsx`);
    });
  }





  public rowSelectionKey(context: RowArgs): string {
    return context.dataItem;
  }

}
