import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'grc-man-day-panel',
  templateUrl: './man-day-panel.component.html',
  styleUrls: ['./man-day-panel.component.scss'],
  providers: [DatePipe]
})
export class ManDayPanelComponent {
  public breakupTypes = [
    'Stage Wise Break-Up Of Man-Days',
    'Man-Days Available Per Resource (In-House)',
    'Resource Wise Break-Up Of Man-Days'
  ];
  public showStgWise: boolean = false;
  public showInHouse: boolean = false;
  public showResourceWise: boolean = false;
  public selectedBreakup = 'Stage Wise Break-Up Of Man-Days';
  
  constructor() {
    
  }

  ngOnInit(): void {
   this.onChange(this.selectedBreakup);
  }

  onChange(value: any) {
    if(value == 'Stage Wise Break-Up Of Man-Days') {
      this.showStgWise = true;
      this.showInHouse = false;
      this.showResourceWise = false;
    } else if(value == 'Man-Days Available Per Resource (In-House)') {
      this.showStgWise = false;
      this.showInHouse = true;
      this.showResourceWise = false;
    } else if(value == 'Resource Wise Break-Up Of Man-Days') {
      this.showStgWise = false;
      this.showInHouse = false;
      this.showResourceWise = true;
    }
  }

}



