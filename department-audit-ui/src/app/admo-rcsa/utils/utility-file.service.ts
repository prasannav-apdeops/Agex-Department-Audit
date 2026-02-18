import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UtilityFileService {

  constructor() { }

   public getResidualRiskColorClass(risk: string): string {
    switch (risk) {
      case 'Active Management':
        return 'admo-risk-red';
      case 'Continuous Review':
        return 'admo-risk-orange';
      case 'Periodic Monitoring':
        return 'admo-risk-yellow';
      case 'No Major Concern':
        return 'admo-risk-green';
      default:
        return '';
    }
  }

   public getRiskColorClass(risk: string): string {
    switch (risk) {
      case 'Extreme Risk':
        return 'admo-risk-red';
      case 'Significant Risk':
        return 'admo-risk-orange';
      case 'Moderate Risk':
        return 'admo-risk-yellow';
      case 'Low Risk':
        return 'admo-risk-green';
      default:
        return '';
    }
  }
  public getRiskRatingClass(risk: string): string {
    switch (risk) {
      case 'Adequate':
        return 'admo-risk-green';
      case 'Inadequate':
        return 'admo-risk-red';
      default:
        return '';
    }
  }

  public disableWeekends = (date: Date): boolean => {
    const day = date.getDay();
    return day === 0 || day === 6;
  };
  
}
