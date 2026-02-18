import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { KendoLoaderService } from 'src/app/services/kendo-loader.service';
import { Observable, forkJoin } from 'rxjs';
import { finalize, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ChartService {
  public baseUrl = environment.riskRegisterUrl;
  public getUrl = environment.riskLibraryUrl;
  public baseUrlTemplate = environment.itRiskMgtUrl;
  public baseUrlForHeatmap = environment.assetRegister;
  public riskMonitoringUrl = environment.riskMonitoringUrl;
  public admoRisk = environment.admoRisk;
  public masterManagementURL = environment.masterManagementURL;

  constructor(private http: HttpClient, private loadingService: KendoLoaderService) { }


  // public getInherent(): Observable<any> {
  //   const url: string = `${this.baseUrl}/dashboard/inherent/heatmapcounts`;
  //   return this.http.get<any>(url);
  // }

  // public getInherent(): Observable<any> {
  //   const url: string = `${this.baseUrlForHeatmap}/dashboard/inherent/heatmapcounts`;
  //   return this.http.get<any>(url);
  // }
  // //heatmap with filter
  // public getInherentWithFilter(val1, val2): Observable<any> {
  //   const url: string = `${this.baseUrlForHeatmap}/dashboard/inherent/heatmapcounts/${val1}/${val2}`;
  //   return this.http.get<any>(url);
  // }
  // public getInherentCompleteList(): Observable<any> {
  //   const url: string = `${this.baseUrlForHeatmap}/dashboard/inherent/heatmaplist`;
  //   return this.http.post<any>(url, null);
  // }
  // //heatmap with filter
  // public getInherentWithFilterList(val1, val2): Observable<any> {
  //   const url: string = `${this.baseUrlForHeatmap}/dashboard/inherent/heatmaplist/${val1}/${val2}`;
  //   return this.http.post<any>(url, null);
  // }

  // for LULU RcsaReportsComponent 
  // for Inherant Heatmap

  public getInherent(): Observable<any> {
    const url: string = `${this.baseUrlForHeatmap}/dashboard/inherent/heatmapcounts`;
    return this.http.get<any>(url);
  }
  //heatmap with filter
  public getInherentWithFilter(val1, val2): Observable<any> {
    const url: string = `${this.baseUrlForHeatmap}/dashboard/inherent/heatmapcounts/${val1}/${val2}`;
    return this.http.get<any>(url);
  }
  public getInherentCompleteList(): Observable<any> {
    const url: string = `${this.baseUrlForHeatmap}/dashboard/inherent/heatmaplist`;
    return this.http.post<any>(url, null);
  }
  //heatmap with filter
  public getInherentWithFilterList(val1, val2): Observable<any> {
    const url: string = `${this.baseUrlForHeatmap}/dashboard/inherent/heatmaplist/${val1}/${val2}`;
    return this.http.post<any>(url, null);
  }

  public getCompleteInherent(): Observable<any> {
    const url: string = `${this.baseUrl}/dashboard/inherent/heatmapexport`;
    return this.http.get<any>(url);
  }

  // for Residual Heatmap

  public getResidual(): Observable<any> {
    const url: string = `${this.baseUrlForHeatmap}/dashboard/residual/heatmapcounts`;
    return this.http.get<any>(url);
  }
  public getResidualwithFilter(val1, val2): Observable<any> {
    const url: string = `${this.baseUrlForHeatmap}/dashboard/residual/heatmapcounts/${val1}/${val2}`;
    return this.http.get<any>(url);
  }
  public getResidualCompleteList(): Observable<any> {
    const url: string = `${this.baseUrlForHeatmap}/dashboard/residual/heatmaplist`;
    return this.http.post<any>(url, null);
  }
  //heatmap with filter
  public getResidualWithFilterList(val1, val2): Observable<any> {
    const url: string = `${this.baseUrlForHeatmap}/dashboard/residual/heatmaplist/${val1}/${val2}`;
    return this.http.post<any>(url, null);
  }

  // public getResidual(): Observable<any> {
  //   const url: string = `${this.baseUrl}/dashboard/residual/heatmapcounts`;
  //   return this.http.get<any>(url);
  // }

  public getKRIByAll(kriFormVal): Observable<any> {
    // const url: string = `${this.riskMonitoringUrl}/kri/metricsupdate/chartByAllfields/${kriId}/${financialYear}/${frequency}`;
    // return this.http.get<any>(url);
    const url: string = `${this.riskMonitoringUrl}/kri/metricsupdate/chartByAllfields`;
    return this.http.post<any>(url, kriFormVal);
  }

  getRAGByAll(ragFormVal) {
    // const url: string = `${this.riskMonitoringUrl}/kri/metricsupdate/thresholdChartByAllfields/${financialYear}/'Q4'/${rag}/${department}`;
    const url: string = `${this.riskMonitoringUrl}/kri/metricsupdate/thresholdChartByAllfields`;
    return this.http.post<any>(url, ragFormVal);
  }


  public getCompleteResidual(): Observable<any> {
    const url: string = `${this.baseUrl}/dashboard/residual/heatmapexport`;
    return this.http.get<any>(url);
  }

  public getInherentDetails(val1, val2): Observable<any> {
    const url: string = `${this.baseUrl}/dashboard/inherent/map/getdetails/${val1}/${val2}`;
    return this.http.get<any>(url);
  }

  public getResidualDetails(val1, val2): Observable<any> {
    const url: string = `${this.baseUrl}/dashboard/residual/map/getdetails/${val1}/${val2}`;
    return this.http.get<any>(url);
  }

  public getRiskDetatilList(val1): Observable<any> {
    const url: string = `${this.getUrl}/risklibrary/getRiskDetatilList`;
    return this.http.post<any>(url, val1);
  }
  public getRiskDetatilExport(val1): Observable<any> {
    const url: string = `${this.getUrl}/risklibrary/getRiskExportList`;
    return this.http.post<any>(url, val1);
  }


  public getInherantDetailsInherent(json: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrlForHeatmap}/dashboard/inherent/heatmap/list`, json);
  }

  public getInherantDetailsResidual(json: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrlForHeatmap}/dashboard/residual/heatmap/list`, json);
  }



  // RCSA Dashbord Inherent

  public getInherentRiskMap(): Observable<any> {
    return this.http.get<any>(`${this.baseUrlForHeatmap}/dashboard/inherent/heatmapcounts`);
  }

  public filterInherentMapCount(finalJson: any): Observable<any> {
    const url: string = `${this.baseUrlForHeatmap}/dashboard/inherent/heatmapcounts/${finalJson.financialYear}/${finalJson.financialPeriod}/${finalJson.organization}/${finalJson.department}/${finalJson.riskOwner}/${finalJson.riskCategory}/${finalJson.riskSubCategory}/${finalJson.riskStatus}`;
    return this.http.post<any>(url, finalJson);
  }

  // RCSA Dashbord Residual
  public getresidualRiskMap(): Observable<any> {
    return this.http.get<any>(`${this.baseUrlForHeatmap}/dashboard/residual/heatmapcounts`);
  }


  public filterResidulMapCount(finalJson: any): Observable<any> {
    const url: string = `${this.baseUrlForHeatmap}/dashboard/residul/heatmapcounts/${finalJson.financialYear}/${finalJson.financialPeriod}/${finalJson.organization}/${finalJson.department}/${finalJson.riskOwner}/${finalJson.riskCategory}/${finalJson.riskSubCategory}/${finalJson.riskStatus}`;
    return this.http.post<any>(url, finalJson);
  }


  public getInherentMapAdmo(): Observable<any> {
    return this.http.get<any>(`${this.admoRisk}/rcsa/dashboard/inherent/heatmapcounts`);
  }
  public filterInherentMapCountAdmo(finalJson: any): Observable<any> {
    return this.http.post<any>(`${this.admoRisk}/rcsa/dashboard/inherent/heatmapcounts/withFilter`, finalJson);
  }
  public auitableEntityGetAll(): Observable<any> {
    return this.http.get(`${this.masterManagementURL}/mdm/om/find/all/entity`);
  }

  public getAllRisks(): Observable<any> {
    return this.http.post(`${this.masterManagementURL}/mdm/risk/find/all`, null);

  }

  public getResidualMapAdmo(): Observable<any> {
    return this.http.get<any>(`${this.admoRisk}/rcsa/dashboard/residual/heatmapcounts`);
  }

  public filterResidualMapCountAdmo(finalJson: any): Observable<any> {
    return this.http.post<any>(`${this.admoRisk}/rcsa/dashboard/residual/heatmapcounts/withFilter`, finalJson);
  }

  public exportPDF(payload: any): Observable<Blob> {
    this.loadingService.show();
    return this.http
      .post(`${this.admoRisk}/rcsa/action-plan-report/download-action-plan-report/pdf`, payload, {
        responseType: 'blob',
      })
      .pipe(finalize(() => this.loadingService.hide()));
  }

  public exportExcel(payload: any): Observable<Blob> {
    this.loadingService.show();
    return this.http
      .post(`${this.admoRisk}/rcsa/action-plan-report/download-action-plan-report`, payload, {
        responseType: 'blob',
      })
      .pipe(finalize(() => this.loadingService.hide()));
  }

  public getActionPlanReport(payload: any): Observable<any[]> {
    this.loadingService.show();
    const url = `${this.admoRisk}/rcsa/action-plan-report/getReport`;
    return this.http.post<any[]>(url, payload).pipe(
      map((response) => {
        return response;
      }),
      finalize(() => this.loadingService.hide())
    );
  }

  public getDropDownData(): Observable<any> {
    this.loadingService.show();
    const url = this.admoRisk;
    const partiesResponsible$ = this.http.get<any[]>(`${url}/rcsa/action-plan-report/parties-responsible`);
    const statuses$ = this.http.get<any[]>(`${url}/rcsa/action-plan-report/statuses`);
    const auditableEntities$ = this.http.get<any[]>(`${url}/rcsa/action-plan-report/auditable-entities`);
    const riskTypes$ = this.http.get<any[]>(`${url}/rcsa/action-plan-report/risk-types`);
    return forkJoin({
      partiesResponsible: partiesResponsible$,
      statuses: statuses$,
      auditableEntities: auditableEntities$,
      riskTypes: riskTypes$
    }).pipe(
      map((response) => {
        return {
          partiesResponsible: response.partiesResponsible,
          statuses: response.statuses,
          auditableEntities: response.auditableEntities,
          riskTypes: response.riskTypes
        };
      }),
      finalize(() => this.loadingService.hide())
    );
  }

  public exportExcelData(payload: any): Observable<Blob> {
    this.loadingService.show();
    return this.http
      .post(`${this.admoRisk}/rcsa/action-plan-report/download-filtered-status-count/excel`, payload, {
        responseType: 'blob',
      })
      .pipe(finalize(() => this.loadingService.hide()));
  }

  public exportExcelAllData(payload: any): Observable<Blob> {
    this.loadingService.show();
    return this.http
      .post(`${this.admoRisk}/rcsa/action-plan-report/download-allstatus-count-excel`, payload, {
        responseType: 'blob',
      })
      .pipe(finalize(() => this.loadingService.hide()));
  }

  public getChartData(payload: any): Observable<any[]> {
    this.loadingService.show();
    const url = `${this.admoRisk}/rcsa/action-plan-report/filtered-status-count`;
    return this.http.post<any[]>(url, payload).pipe(
      map((response) => {
        return response;
      }),
      finalize(() => this.loadingService.hide())
    );
  }

  public getAllChartData(): Observable<any[]> {
    this.loadingService.show();
    const url = `${this.admoRisk}/rcsa/action-plan-report/Allstatus-count`;
    return this.http.get<any[]>(url).pipe(
      map((response) => {
        return response;
      }),
      finalize(() => this.loadingService.hide())
    );
  }

  public getAllOrgMapping(): Observable<any> {
    return this.http.get(`${this.masterManagementURL}/mdm/om/find/all`);
  }

    public getAllRisksClassification(): Observable<any> {
    return this.http.post(`${this.masterManagementURL}/mdm/risk/classification/find/all`, null);
  }

}
