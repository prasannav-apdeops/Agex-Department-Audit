import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ThresholdDefinition } from '../models/kri';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ThresholdService {

  public baseUrl = environment.riskMonitoringUrl;
  public thresholdDefinition: ThresholdDefinition
  constructor(private http: HttpClient) { }

   /**get all dropdown values**/
   public getAllDropDownValues(): Observable<any> {
    const url: string = `${this.baseUrl}/krithreshold/dropdownvalues`;
    return this.http.get<any>(url);
  }
  public createThresholdDefinition(thresholdDefinition: ThresholdDefinition) {
    const url: string = `${this.baseUrl}/kri/threshold/new`;
    return this.http.post(url, thresholdDefinition);
  }
  public updatThreshold(thresholdDefinition: ThresholdDefinition,KriId) {
    const url: string = `${this.baseUrl}/kri/threshold/modify/${KriId}`;
    return this.http.put(url, thresholdDefinition);
  }
  public getThresholdDefinitionByKri(KriId: any){
  const url: string = `${this.baseUrl}/kri/threshold/kri/${KriId}`;
  return this.http.get<any>(url);
  }
 
}
