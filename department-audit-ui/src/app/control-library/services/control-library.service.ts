import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Control } from '../models/control';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ControlLibraryService {
  public baseUrl = environment.controlLibraryUrl;

  /**these objects are used to pass data between components**/
  public ControlDetail: Control;
  public control: Control

  constructor(private http: HttpClient) { }

  /**get all control details**/
  public getAllControls(): Observable<any> {
    const url: string = `${this.baseUrl}/controlLibrary/control/find/all`;
    return this.http.post(url, null);
  }

  /**create control details**/

  public createControl(control: Control) {
    const url: string = `${this.baseUrl}/controlLibrary/control/new`;
    return this.http.post(url, control);
  }

  /**update control**/
  public updateControl(control) {
    const url: string = `${this.baseUrl}/controlLibrary/control/modify`;
    return this.http.put(url, control);
  }

  /**delete control**/
  public deleteControl(control) {
    const url: string = `${this.baseUrl}/controlLibrary/control/remove`;
    return this.http.put(url, control);
  }

  /**delete control**/
  public deleteBatchControl(control) {
    const url: string = `${this.baseUrl}/controlLibrary/control/remove/list`;
    return this.http.put(url, control);
  }

  public getAllDropDownValues(): Observable<any> {
    const url: string = `${this.baseUrl}/control/getAllDropDownValues`;
    return this.http.get<any>(url);
  }

  //Arabic API
  public getAllControlsArabic(): Observable<any> {
    const url: string = `${this.baseUrl}/controlLibrary/arabic/control/find/all`;
    return this.http.get<any>(url);
  }

  public getAllDropDownValuesArabic(): Observable<any> {
    const url: string = `${this.baseUrl}/control/arabic/getAllDropDownValues`;
    return this.http.get<any>(url);
  }
  public createControlArabic(control: Control) {
    const url: string = `${this.baseUrl}/controlLibrary/arabic/control/new`;
    return this.http.post(url, control);
  }

  /**update control**/
  public updateControlArabic(control) {
    const url: string = `${this.baseUrl}/controlLibrary/arabic/control/modify`;
    return this.http.put(url, control);
  }

  /**delete control**/
  public deleteControlArabic(control) {
    const url: string = `${this.baseUrl}/controlLibrary/arabic/control/remove`;
    return this.http.put(url, control);
  }

  //Thai API
  public getAllControlsthai(): Observable<any> {
    const url: string = `${this.baseUrl}/controlLibrary/thai/control/find/all`;
    return this.http.get<any>(url);
  }

  public getAllDropDownValuesthai(): Observable<any> {
    const url: string = `${this.baseUrl}/control/thai/getAllDropDownValues`;
    return this.http.get<any>(url);
  }
  public createControlthai(control: Control) {
    const url: string = `${this.baseUrl}/controlLibrary/thai/control/new`;
    return this.http.post(url, control);
  }

  /**update control**/
  public updateControlthai(control) {
    const url: string = `${this.baseUrl}/controlLibrary/thai/control/modify`;
    return this.http.put(url, control);
  }

  /**delete control**/
  public deleteControlthai(control) {
    const url: string = `${this.baseUrl}/controlLibrary/thai/control/remove`;
    return this.http.put(url, control);
  }

}
