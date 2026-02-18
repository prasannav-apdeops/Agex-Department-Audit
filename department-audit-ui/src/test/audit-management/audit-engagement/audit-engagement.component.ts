import {
  Component,
  OnInit,
  SimpleChanges,
  ChangeDetectorRef,
  ViewChild,
  HostListener,
} from '@angular/core';
import { AuditEngagementService } from './services/audit-engagement.service';
import { AuditService } from '../services/audit.service';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Router } from '@angular/router';

@Component({
  selector: 'audit-engagement',
  templateUrl: './audit-engagement.component.html',
  styleUrls: ['./audit-engagement.component.scss'],
})
export class AuditEngagementComponent implements OnInit {
  iapsrNo: any;
  maxGridWidth: string;
  roleAuditee: boolean=false;
  iap_from:any;
  iap_to:any
  ngOnInit(): void {
    this.getScreenSize()
       let helper = new JwtHelperService();
        let token = sessionStorage.getItem('oauth-access-token');
        const tokenPayload = helper.decodeToken(token);
        let roles = tokenPayload.authorities;
if(roles.includes('ROLE_RCM_W_APPROVER_ERM')){
      this.userGroup = 'Approver';
     }
    else if(roles.includes('ROLE_RCM_W_CHECKER_ERM')){
      this.userGroup = 'Checker';
     } else if(roles.includes('ROLE_RCM_W_MAKER_ERM')){
      this.userGroup = 'Maker';
     }
      if(roles.includes('ROLE_RCM_R_AUDITEE_ERM')){
          this.roleAuditee=true;
          this.selectedTabIndex=1;
      }
    this.computeCurrentStepOnLoad();
    this.loadCoverage();
    this.setStepperSteps('');
  }
    
  selectedTabIndex = 0;
  iap: string = 'ADMO/IAP/2026/005';
  map: string = 'ADMO/MAP/2026/006';
  userGroup: string = '';
  auditData: any[] = [];
  auditHeader: any[] = [
    {
      displayName: 'Master Audit Plan ID',
      fieldName: 'masterAuditId',
      width: '80',
    },
    { displayName: 'AE ID', fieldName: 'aeid', width: '40' },
    { displayName: 'Auditable Entity', fieldName: 'auditableString', width: '80' },
    { displayName: 'Description', fieldName: 'auditableString', width: '100' },
    { displayName: 'Financial Year', fieldName: 'fy', width: '100' },
    {
      displayName: 'Financial Period',
      fieldName: 'financialPeriods',
      width: '100',
    },
  ];
  
  auditEngagementPlanningSteps: any[] = [];
 @HostListener('window:resize', ['$event'])
  public getScreenSize(_event?) {
    let width = window.innerWidth;
    
    this.maxGridWidth = width - 120 + "px";
    
  }
  setStepperSteps(planningMemoStatus: string) {
    const isApproved = planningMemoStatus === 'Approved';
    this.auditEngagementPlanningSteps = [
      { label: 'Planning Memorandum' },
      { label: 'Kick-off & MOM', disabled: !isApproved },
      { label: 'LOR', disabled: !isApproved },
      { label: 'Process Understanding', disabled: !isApproved },
      // { label: 'RCM & Audit Program', disabled: !isApproved },
    ];
  }

  currentStepIndex: number = 1;
  aeid:any='';
  constructor(private auditEngagementService: AuditEngagementService,private router: Router,private auditService: AuditService) {
    this.auditData=[JSON.parse(JSON.stringify(this.auditService.auditPlan))]
    console.log(this.auditData)
    this.iapsrNo=this.auditData && this.auditData[0]['srNo'];
    this.aeid=this.auditData && this.auditData[0]['auditableString'];
    this.iap=this.auditService.auditPlan['individualAuditPlanId'];

    this.map=this.auditService.auditPlan['masterAuditId'];
  }
redirectToIAP() {
      this.auditService.auditPlan.masterAuditPlanId = this.auditService.auditPlan.masterAuditPlanId;
      this.auditService.auditPlan.desc = this.auditService.auditPlan.desc;
      this.auditService.auditPlan.srNo = this.auditService.auditPlan['masterAuditPlanSrNo'];
      
      this.router.navigate(["/side-navbar", "individual-audit-plan"], {});
    }
  computeCurrentStepOnLoad() {
    this.auditEngagementService
      .getAllPlanningMemorandum(this.iap)
      .subscribe((res) => {
        if (res) {
          let kickOffStatus = '';
          let lorStatus = '';
          let lorValidLinkLength = 0;

          if (res.vStatus == 'Approved') {
            this.setStepperSteps(res.vStatus);
            this.currentStepIndex = 1;
            this.auditEngagementService
              .getActionPlan(this.iap)
              .subscribe((res) => {
                if (res && Array.isArray(res) && res.length) {
                  kickOffStatus = res[0].vStatus;
                }
                if (kickOffStatus == 'Approved') {
                  this.currentStepIndex = 2;
                  this.auditEngagementService.getLor(this.iap).subscribe({
                    next: (res) => {
                      if (res && Array.isArray(res) && res.length) {
                        lorStatus = res[0].vStatus;

                        res.forEach((e, i) => {
                          if (e.vLink != null && e.vLinkSubmittedOn != null) {
                            lorValidLinkLength++;
                          }
                        });
                        if (lorStatus == 'Approved') {
                          this.currentStepIndex = 3;
                        }
                      }
                    },
                  });
                }
              });
          }
        }
      });
  }

  onTabSelect(event: any) {
    this.selectedTabIndex = event.index;
  }

  onStepSelect(step) {
    this.currentStepIndex = step;
  }
  coverageDetails:any=[]
  loadCoverage(){
        
      this.auditService.getCoverageWithIAP(this.iapsrNo).subscribe((res:any)=>{
        this.coverageDetails=[res.result]
      })
  }
  toggleCollapse(event: MouseEvent): void {
    const icon = event.currentTarget as HTMLElement;
    const card = icon.closest('kendo-card');
    const content = card?.querySelector('.content');

    if (content?.classList.contains('show')) {
      content.classList.remove('show');
      content?.classList.add('no-show');
      icon.classList.remove('k-i-arrow-chevron-up');
      icon.classList.add('k-i-arrow-chevron-down');
    } else {
      content.classList.remove('no-show');
      content?.classList.add('show');
      icon.classList.remove('k-i-arrow-chevron-down');
      icon.classList.add('k-i-arrow-chevron-up');
    }
  }

}
