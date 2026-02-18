import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FormulaDetails } from '../models/formuls';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FormulaService {
  public baseUrl = environment.riskMonitoringUrl;
  public formula: FormulaDetails;

  constructor(private http: HttpClient) { }

   /**get all dropdown values**/
   public getAllDropDownValues(): Observable<any> {
    const url: string = `${this.baseUrl}/kriformula/dropdownvalues`;
    return this.http.get<any>(url);
  }
  public createFormula(formula: FormulaDetails) {
    const url: string = `${this.baseUrl}/kri/formula/new`;
    return this.http.post(url, formula);
  }
  public updateFormula(formula: FormulaDetails,KriId) {
    const url: string = `${this.baseUrl}/kri/formula/modify/${KriId}`;
    return this.http.put(url, formula);
  }
  public getFormulaByKri(KriId: any){
  const url: string = `${this.baseUrl}/kri/formula/kri/${KriId}`;
  return this.http.get<any>(url);
  }
  
}
