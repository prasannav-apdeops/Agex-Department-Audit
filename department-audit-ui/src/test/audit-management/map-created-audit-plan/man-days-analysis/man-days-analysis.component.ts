import { Component } from '@angular/core';

@Component({
  selector: 'grc-man-days-analysis',
  templateUrl: './man-days-analysis.component.html',
  styleUrls: ['./man-days-analysis.component.scss']
})
export class ManDaysAnalysisComponent {

   selectedPanel: string = 'manDay';

onManDaySelect(event: any): void {
  const panelId = 'manDay';
  this.selectedPanel = panelId;
}

onBudgetSelect(event: any): void {
  const panelId = 'budget';
  this.selectedPanel = panelId;
}


}
