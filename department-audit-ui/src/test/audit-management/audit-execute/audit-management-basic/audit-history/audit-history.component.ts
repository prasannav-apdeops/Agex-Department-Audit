import { Component, Input } from '@angular/core';
import { RcmService } from '../service/rcm-service.service';

@Component({
  selector: 'grc-audit-history',
  templateUrl: './audit-history.component.html',
  styleUrls: ['./audit-history.component.scss']
})
export class AuditHistoryComponent {
  @Input() tab:any;
  @Input() id:any
  
  view:any=[]
  constructor(public service:RcmService){}

  ngOnChanges(){

  }
ngOnInit(){
this.loadGrid();
}
loadGrid(){
  let url="api/rcm/"+this.tab+"/"+this.id+"/audit/log"
  this.view=[]
  this.service.audit_history(url).subscribe((res:any)=>{
    this.view=res['result']
  })
}
}
