import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MasterManagementService } from '../../service/master-management.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-level-create',
  templateUrl: './level-create.component.html',
  styleUrls: ['./level-create.component.scss']
})
export class LevelCreateComponent implements OnInit {
  public currentUrlSegment: string = '';
  public levelText: any;
  public levelCreateForm: FormGroup;
  public isLoading = false;
  public levelGridData: any;
  public customError: string;
  public showCustomError = false;
  constructor(private router: Router,
    private activatedRoute: ActivatedRoute,
    private masterManagementService: MasterManagementService,
    private ewsNotificationService: EwsNotificationService,
    private fb: FormBuilder
  ) { }
  ngOnInit() {
    const urlSegments = this.activatedRoute.snapshot.url;
    this.currentUrlSegment = urlSegments[urlSegments?.length - 1].path;
    this.levelCreate();
    this.loadLevelCreateForm();
    this.loadAllLevel();
    this.hasWritePermission();
  }

  public hasWriteAccess: boolean = false;
  public hasWritePermission() {
    let roles = ["ADMO_ROLE_ORG_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public loadLevelCreateForm(): void {
    this.levelCreateForm = this.fb.group({
      level: ['', Validators.required],
    });
  }

  public levelCreate(): void {
    const levelMapping: { [key: string]: string } = {
      'dg-level-create': 'admo.master.management.create.dg.level',
      'dg-office-level-create': 'admo.master.management.create.dg.office.level',
      'section-level-create': 'admo.master.management.create.section.level',
      'sector-level-create': 'admo.master.management.create.sector.level',
      'department-level-create': 'admo.master.management.create.department.office.level',
      'unit-level-create': 'admo.master.management.create.unit.level'
    };
    this.levelText = levelMapping[this.currentUrlSegment] || '';
  }

  loadAllLevel(): void {
    const apiMap = {
      'dg-level-create': () => this.masterManagementService.getAllDGLevel(),
      'dg-office-level-create': () => this.masterManagementService.getAllDGOfficeLevel(),
      'unit-level-create': () => this.masterManagementService.getAllUnitLevel(),
      'section-level-create': () => this.masterManagementService.getAllSectionLevel(),
      'sector-level-create': () => this.masterManagementService.getAllSectorLevel(),
      'department-level-create': () => this.masterManagementService.getAllDepartmentLevel(),
    };
    const apiCall = apiMap[this.currentUrlSegment];
    if (apiCall) {
      apiCall().subscribe({
        next: (response: any) => {
          this.levelGridData = response?.result;
        },
        error: (err: any) => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        },
      });
    }
  }


  public duplicateCheck(eve: any): void {
    const inputValue = this.getInputValue(eve);
    this.checkForDuplicate(inputValue);
  }

  public checkTrim(): void {
    const levelValue = this.getTrimmedLevelValue();
    this.checkForDuplicate(levelValue);
  }

  private checkForDuplicate(inputValue: string): void {
    if (this.levelGridData?.length > 0) {
      const userExists = this.isDuplicate(inputValue);
      this.showCustomError = userExists;
      this.customError = userExists ? this.getErrorMessage() : '';
    }
  }

  private getInputValue(eve: any): string {
    return eve.target?.value ?? eve?.value?.level;
  }

  private getTrimmedLevelValue(): string {
    let levelValue = this.levelCreateForm.get('level')?.value;
    if (typeof levelValue === 'string') {
      levelValue = levelValue.trim();
      this.levelCreateForm.get('level')?.setValue(levelValue, { emitEvent: false });
    }
    return levelValue;
  }

  private isDuplicate(inputValue: string): boolean {
    return this.levelGridData.some((levelCheck: any) =>
      levelCheck?.level === inputValue &&
      (levelCheck?.activeFlag === 'Y' || levelCheck?.activeFlag === 'N')
    );
  }
  private getErrorMessage(): string {
    return this.ewsNotificationService.getLangVal('admo.master.management.level.already.exists');
  }





  cancelLevel(): void {
    const levelMapping: { [key: string]: string } = {
      'dg-level-create': 'dg-level-create',
      'dg-office-level-create': 'dg-office-level-create',
      'section-level-create': 'section-level-create',
      'sector-level-create': 'sector-level-create',
      'department-level-create': 'department-level-create',
      'unit-level-create': 'unit-level-create'
    };
    const nextSegment = levelMapping[this.currentUrlSegment];
    if (nextSegment) {
      this.router.navigate(["/side-navbar", "organization-master-grid"]);
      this.masterManagementService.navigateLinks.next(nextSegment);
    }
  }


  public saveLevel(): void {
    if (this.levelCreateForm.valid) {
      this.isLoading = true;
      let json = this.levelCreateForm.value;
      json.reason = "";
      const levelCreateMapping = {
        'dg-level-create': this.masterManagementService.dgLevelCreate.bind(this.masterManagementService),
        'dg-office-level-create': this.masterManagementService.dgOfficeLevelCreate.bind(this.masterManagementService),
        'section-level-create': this.masterManagementService.sectionLevelCreate.bind(this.masterManagementService),
        'unit-level-create': this.masterManagementService.unitLevelCreate.bind(this.masterManagementService),
        'sector-level-create': this.masterManagementService.sectorLevelCreate.bind(this.masterManagementService),
        'department-level-create': this.masterManagementService.departmentLevelCreate.bind(this.masterManagementService),
      };
      const createApiCall = levelCreateMapping[this.currentUrlSegment];
      if (createApiCall) {
        this.makeApiCall(createApiCall, json);
      } else {
        console.error(`Unknown URL segment: ${this.currentUrlSegment}`);
        this.isLoading = false;
      }
    } else {
      this.levelCreateForm.markAllAsTouched();
    }
  }

  private makeApiCall(apiCall: Function, json: any): void {
    apiCall(json).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.showSuccessNotification();
      },
      error: (err) => {
        console.error('An error occurred:', err);
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.isLoading = false;
      },
    });
  }

  private showSuccessNotification(): void {
    const notificationMap = {
      'dg-level-create': 'admo.master.management.create.dg.level.success',
      'dg-office-level-create': 'admo.master.management.create.dg.office.level.success',
      'section-level-create': 'admo.master.management.create.section.level.success',
      'sector-level-create': 'admo.master.management.create.sector.level.success',
      'department-level-create': 'admo.master.management.create.department.level.success',
      'unit-level-create': 'admo.master.management.create.unit.level.success',
    };

    const notificationKey = notificationMap[this.currentUrlSegment];
    if (notificationKey) {
      this.cancelLevel();
      this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal(notificationKey));
    }
  }





}
