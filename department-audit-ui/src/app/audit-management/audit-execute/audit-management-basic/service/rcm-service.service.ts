import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class RcmService {
  public baseUrl = environment.rcmurl;
  public fwUrl=environment.fwUrl
  riskValueRearrange:any={'OPR':"Operational Risk",'FIN':'Financial Risk',
    'COM':'Compliance Risk','STR':'Strategic Risk','REP':'Reputational Risk'
  }
  constructor(private http: HttpClient, private translate: TranslateService) { }

  public saveRcmDetails(payload): Observable<any> {
  console.log('save() method in service called with:');
    const url: string = `${this.baseUrl}/api/rcm/save`;
     console.log('url',url);
     console.log('payload',payload);
    return this.http.post<any>(url, payload);
  }

  public getRcmDetails(iapSrno): Observable<any> {
  console.log('save() method in service called with:');
    const url: string = `${this.baseUrl}/api/rcm/iap/`+iapSrno;
     console.log('url',url);
    return this.http.get<any>(url);
  }

  public getIherentRiskAssessmentDetails(rcmId): Observable<any>{
    const url: string =`${this.baseUrl}/api/`+rcmId+`/inherent-risk`;
    return this.http.get<any>(url);
  }

  public createIherentRiskUniqueId(rcmId, aeId, fy): Observable<any>{
    const url: string =`${this.baseUrl}/api/`+rcmId+`/inherent-risk/iraId?aeId=`+aeId+`&fy=`+fy;
    return this.http.post<any>(url,null);
  }

  public saveInherentDetails(rcmId, payload): Observable<any>{
    const url: string =`${this.baseUrl}/api/`+rcmId+`/inherent-risk/save`;
    console.log("payload", payload);
    return this.http.put<any>(url,payload);
  }

  public submitInherentDetails(rcmId, payload): Observable<any>{
    const url: string =`${this.baseUrl}/api/`+rcmId+`/inherent-risk/submit`;
    console.log("payload", payload);
    return this.http.put<any>(url,payload);
  }
  public approverCall(url,payload):Observable<any>{
    let curl:string=`${this.fwUrl}/${url}`
    return this.http.post(curl,payload)
  }

  public loadAuditPgm(rcmid):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/ap/${rcmid}/view`
    return this.http.get(url);
  }
  public saveAuditPgm(rcmid,payload):Observable<any>{
    let url:string=`${this.baseUrl}/api/${rcmid}/audit-program/save`

    return this.http.post(url,payload);
  }
  public submitAuditPgm(rcmid,payload):Observable<any>{
    let url:string=`${this.baseUrl}/api/${rcmid}/audit-program/submit`

    return this.http.post(url,payload);
  }
  public load_ctrl_assmt(caid):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/ca/${caid}/view`
    return this.http.get(url);
  }
  
  public delete_ctrl(cadId):Observable<any>{
    let durl=`${this.baseUrl}api/control-assessment/details/${cadId}`
    const msgToDelete = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      })
    };
    return this.http.delete(durl,msgToDelete);
  }
  public saveGrid(payload,rcmId):Observable<any>{
   let purl=`${this.baseUrl}/api/${rcmId}/control-assessment/details/save`

    return this.http.put(purl,payload);
  }
  public submitGrid(payload,rcmId):Observable<any>{
    let purl=`${this.baseUrl}/api/${rcmId}/control-assessment/details/submit`
 
     return this.http.put(purl,payload);
   }

   public loadWS_Grid(rcmid):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/risk/${rcmid}/wps/view`

    return this.http.get(url);
  }
  public loadWorkpaper(rcmid):Observable<any>{
    let url=`${this.baseUrl}/api/${rcmid}/workpaper`

    return this.http.get(url);
  }
  public saveWorkPaper(rcmId,payload):Observable<any>{
      
    let headers = new HttpHeaders();
        headers.set('Accept', "*");
    headers.set('Accept', "multipart/form-data");
  let url=`${this.fwUrl}/api/rcm/risk/${rcmId}/wps/save`
    return this.http.post(url,payload,{headers:headers})
  }
  public submitWorkPaper(rcmId,payload):Observable<any>{
  let url=`${this.baseUrl}/api/rcm/risk/${rcmId}/wps/save`
    return this.http.post(url,payload)
  }

  public loadRiskDetails(purl,iapsno):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/${purl}/view?individualAuditPlanId=${iapsno}`

    return this.http.get<any>(url).pipe(map(res=>{

      const result = res?.result ?? [];
  result.map((ele:any)=>{ele.riskType=this.riskValueRearrange[ele.riskType]})
  
  return result

    }));
  }
  saveRisk(data):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/risk/save`
    return this.http.post(url,data)
  }
  submitRisk(data):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/risk/submit`
    return this.http.post(url,data)
  }
  approveRisk(data):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/risk/accept`
    return this.http.post(url,data)
  }
  decline(data):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/risk/decline`
    return this.http.post(url,data)
  }
  saveIRA(id,data){
    let url=`${this.fwUrl}/api/rcm/risk/${id}/ira/save`
    return this.http.post(url,data)
  }  
  loadIRA(id){
    let url=`${this.fwUrl}/api/rcm/ira/${id}/view`
    return this.http.get(url)
  }
  public create_ctrl(url,data):Observable<any>{
    let curl=`${this.fwUrl}/${url}`
    return this.http.post(curl,data);
  }
  public submitReview(url,data):Observable<any>{
    let curl=`${this.fwUrl}/${url}`
    return this.http.post(curl,data);
  }
  public removeCA(data):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/ca/details/${data}`
    return this.http.delete(url);
  }
  public create_ap(url,data):Observable<any>{
    let curl=`${this.fwUrl}/${url}`
    return this.http.post(curl,data);
  }
  public removeAP(data):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/ap/details/${data}`
    return this.http.delete(url);
  }
  public create_tr(url,data):Observable<any>{
    let curl=`${this.fwUrl}/${url}`
    return this.http.post(curl,data);
  }
    public load_tr_assmt(caid):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/risk/${caid}/tr/view`
    return this.http.get(url);
  }
    public removeTR(data):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/tr/${data}`
    return this.http.delete(url);
  }
    public load_obs(caid):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/obs/${caid}/view`
    return this.http.get(url);
  }
    public create_obs(url,data):Observable<any>{
    let curl=`${this.fwUrl}/${url}`
    return this.http.post(curl,data);
  }
    public removeOBS(data):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/obs/details/${data}`
    return this.http.delete(url);
  }
      public deactivate_obs(url):Observable<any>{
    let curl=`${this.fwUrl}/${url}`
    return this.http.put(curl,{});
  }
    saveRR(data){
    let url=`${this.fwUrl}/api/rcm/rr/rating/save`
    return this.http.post(url,data)
  }  
    public load_ctrl_rr(caid):Observable<any>{
    let url=`${this.fwUrl}/api/rcm/rr/${caid}/view`
    return this.http.get(url);
  }
  public downloadFile(purl):Observable<any>{
    let url=`${this.fwUrl}/${purl}`
    return this.http.get(url,{ responseType: 'arraybuffer',  observe: 'response'  });
  }
  audit_history(purl):Observable<any>{
    let url=`${this.fwUrl}/${purl}`
    return this.http.get(url);
  }
  public deleteFile(purl):Observable<any>{
    let url=`${this.fwUrl}/${purl}`
    return this.http.delete(url);
  }
}
