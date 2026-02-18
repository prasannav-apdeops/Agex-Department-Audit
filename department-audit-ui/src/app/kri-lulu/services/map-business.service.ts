import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MapBusiness } from '../models/map-business';
import { MapCategory } from '../models/kri';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MapBusinessService {
  public baseUrl = environment.riskMonitoringUrl;
  public baseUrlforUsers = environment.userManagementUrl;
  public mapBusiness: MapBusiness;
  public mapCategory: MapCategory
  constructor(private http: HttpClient) { }

  /**get all Users details**/
  public getAllUsers(): Observable<any> {
    const url: string = `${this.baseUrlforUsers}/users/user/view`;
    return this.http.get<any>(url);
  }

  /**get all dropdown values**/
  public getAllDropDownValues(): Observable<any> {
    const url: string = `${this.baseUrl}/krimap/dropdownvalues`;
    return this.http.get<any>(url);
  }

  public getMapDDvalues(): Observable<any> {
    const url: string = `${this.baseUrlforUsers}/risk/master/dropdown`;
    return this.http.post<any>(url, '');
  }

  public getDeptDDvalues(): Observable<any> {
    const url: string = `${this.baseUrlforUsers}/department/find/all`;
    return this.http.post<any>(url, '');
  }

  public createMapCategory(mapCategory: MapCategory) {
    const url: string = `${this.baseUrl}/kri/map/category/new`;
    return this.http.post(url, mapCategory);
  }
  public updateMapCategory(mapCategory: MapCategory, KriId) {
    const url: string = `${this.baseUrl}/kri/map/category/modify/${KriId}`;
    return this.http.put(url, mapCategory);
  }
  public getMapCategoryByKri(KriId: any) {
    const url: string = `${this.baseUrl}/kri/map/category/kri/${KriId}`;
    return this.http.get<any>(url);
  }
}
