import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { OtherDetails } from '../models/otherDetails';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OtherDetailsService {
  public baseUrl = environment.riskMonitoringUrl;
  public otherDetails: OtherDetails;
  constructor(private http: HttpClient) { }

  /**get all dropdown values**/
  public getAllDropDownValues(): Observable<any> {
    const url: string = `${this.baseUrl}/kriotherdetail/dropdownvalues`;
    return this.http.get<any>(url);
  }
  public createOtherDetails(otherDetails) {
    const url: string = `${this.baseUrl}/kri/otherdetail/new`;
    return this.http.post(url, otherDetails);
  }
  public updateOtherDetails(otherDetails: OtherDetails, KriId) {
    const url: string = `${this.baseUrl}/kri/otherdetail/modify/${KriId}`;
    return this.http.put(url, otherDetails);
  }
  public getOtherDetailsByKri(KriId: any) {
    const url: string = `${this.baseUrl}/kri/otherdetail/kri/${KriId}`;
    return this.http.get<any>(url);
  }

  public getAttachments(detailId): Observable<any> {
    const url: string = `${this.baseUrl}/kri/otherdetail/find/${detailId}`;
    return this.http.get<any>(url);
  }
  public getDownloadAttachments(docId,kriId): Observable<any> {
    const url: string = `${this.baseUrl}/kri/otherdetail/attachment/download/${docId}/${kriId}`;
    return this.http.get<any>(url);
  }
  public deleteAttachment(docID,kriId): Observable<any> {
    const url: string = `${this.baseUrl}/kri/otherdetail/attachment/remove/${docID}/${kriId}`;
    return this.http.put<any>(url, docID);
  }

}
