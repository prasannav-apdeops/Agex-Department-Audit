import { Component, OnInit } from '@angular/core';
import { MasterManagementService } from '../service/master-management.service';

@Component({
  selector: 'grc-organization-master',
  templateUrl: './organization-master.component.html',
  styleUrls: ['./organization-master.component.scss']
})
export class OrganizationMasterComponent implements OnInit {

  selectedTabIndex = 0;
  constructor(private masterManagement: MasterManagementService) { }
  ngOnInit() {
    this.masterManagement.navigateLinks.subscribe({
      next: (response) => {
        if (response) {
          const tabIndexMapping: { [key: string]: number } = {
            'dg-level-create': 0,
            'dg-office-level-create': 1,
            'sector-level-create': 2,
            'department-level-create': 3,
            'section-level-create': 4,
            'unit-level-create': 5
          };
          this.selectedTabIndex = tabIndexMapping[response] !== undefined ? tabIndexMapping[response] : -1; // Default to -1 if no match
        }
      },
      error: (error) => {
        console.error('Error:', error);
      }
    });

  }

}
