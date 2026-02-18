import {
  Component,
  ElementRef,
  Input,
  OnInit,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import {
  AxisLabelVisualArgs,
  ChartComponent,
  SeriesHighlight,
} from '@progress/kendo-angular-charts';
import { IntlService } from '@progress/kendo-angular-intl';
import { PopupRef, PopupService } from '@progress/kendo-angular-popup';
import { exportPDF, geometry } from '@progress/kendo-drawing';
import { saveAs } from '@progress/kendo-file-saver';

function mm(val: number): number {
  return val * 2.8347;
}

const PAGE_RECT = new geometry.Rect([0, 0], [mm(210 - 20), mm(297 - 20)]);

@Component({
  selector: 'ews-chart',
  templateUrl: './chart.component.html',
  styleUrls: ['./chart.component.scss']
})
export class ChartsComponent implements OnInit {

  @ViewChild('chart')
  private chart: ChartComponent;
  centerVal: any;
  @Input() chartDatas: any;
  @Input() from: any = 'single';
  exportOptions: string[] = ['image', 'svg', 'pdf'];
  @Input() chartTypes: string[];
  chartType: string;

  public isPiechartDatasPrepared: boolean = false;
  public alertsMap = new Map();
  public seriesHighlight: SeriesHighlight = {
    // Line series draw an overlay with the same shape as the marker..
    markers: {
      color: '#000',
      opacity: 0.5,
    },
  };
  constructor(private popupService: PopupService, private intlService: IntlService ) {}

  ngOnInit(): void {
    console.log(this.chartDatas);
    this.chartType = this.chartDatas.chartType;
    if (this.chartType == 'donut') {
      this.chartDatas.title = this.chartDatas.title;
    }
    if (this.chartType == 'pie') {
      this.chartDatas.title = this.chartDatas.title;
    }
    if (this.chartDatas.title == 'Top 10 Most Generated Alerts')
      this.prepareTooltipDataForMostGeneratedAlertsChart(this.chartDatas);
  }
  ngOnChanges(changes: SimpleChanges) {
    console.log(changes);
    this.chartType = this.chartDatas.chartType;
    if (this.chartDatas.title == 'Top 10 Most Generated Alerts')
      this.prepareTooltipDataForMostGeneratedAlertsChart(this.chartDatas);
  }

  ngAfterViewInit() {
    // Example: set width based on the container's content
    // this.chartWidth = this.chartContainer.nativeElement.scrollWidth;
  }


  exportChart(item, title): void {
    switch (item) {
      case 'image':
        this.exportImage(title);
        break;
      case 'pdf':
        this.exportPDF(title);
        break;
      case 'svg':
        this.exportSVG(title);
        break;
      default:
        console.log('Default hangler');
        break;
    }
  }

  exportImage(title): void {
    let filename = title + '.png';
    this.chart.exportImage().then((dataURI) => {
      saveAs(dataURI, filename);
    });
  }

  exportPDF(title): void {
    let filename = title + '.pdf';

    const visual = this.chart.exportVisual({
      width: 1000,
    });
    exportPDF(visual, {
      paperSize: 'A3',
      margin: '3cm',
      landscape: true,
    }).then((dataURI) => {
      saveAs(dataURI, filename);
    });
  }

  exportSVG(title): void {
    let filename = title + '.svg';
    this.chart.exportSVG().then((dataURI) => {
      saveAs(dataURI, filename);
    });
  }

  public updateChartType(chartType) {
    if (chartType == 'Pie') {
      if (!this.isPiechartDatasPrepared) this.preparePiechartDatas();
    }
    this.chartType = chartType;
  }

  public preparePiechartDatas() {
    this.isPiechartDatasPrepared = true;
    let categoryArr = this.chartDatas.categories;
    let valueArr = this.chartDatas.seriesData[0].data;
    let i = 0;
    let pieData = categoryArr.map((c) => {
      return { category: c, value: valueArr[i++] };
    });
    this.chartDatas.seriesData = [{ data: pieData }];
  }

  /**method trims the category label if
   * the value has more than 20 chars**/
  showTooltipPopup: boolean = false;
  public labelContent = (e: any) => {
    if (this.chartDatas.title == 'Top 10 Customers by Risk Classification') {
      e.value = e.value.replace(/\s+/g, ' ');
      let wordArr = e.value.split(' ', 2);
      this.showTooltipPopup = true;
      return `${wordArr.join(' ')}...`;
    }
    if (this.chartType == 'donut') {
      return e.category + ' , ' + e.value;
    } else if (this.chartType == 'pie') {
      return e.dataItem.category + ' : ' + e.dataItem.value + '%';
    } else {
      return e.value;
    }
  };

  /**Adding Category tooltip**/
  @ViewChild('popupTemplate', { static: true })
  public popupTemplate: TemplateRef<any>;
  public popupContent: string;

  private popupRef: PopupRef;

  public attachSurfaceHandlers(e: any): void {
    // Note that surface event handlers run outside the Angular Zone.
    // You may need to use NgZone.run to trigger change detection.
    e.sender.surface.bind('mouseenter', (args) => this.onMouseEnter(args));
    e.sender.surface.bind('mouseleave', (args) => this.onMouseLeave());

    // Surface event handlers will be cleared automatically when the chart is destroyed.
  }

  public onMouseEnter(e: any): void {
    if (this.showTooltipPopup) {
      console.log(e.element.parent);
      const tooltip = e.element.parent.tooltip;
      if (!tooltip) {
        return;
      }

      if (this.popupRef) {
        this.popupRef.close();
      }

      this.popupContent = tooltip;
      this.popupRef = this.popupService.open({
        content: this.popupTemplate,
        offset: {
          left: e.originalEvent.pageX + 10,
          top: e.originalEvent.pageY + 10,
        },
      });
    }
  }

  public onMouseLeave(): void {
    if (!this.popupRef) {
      return;
    }

    this.popupRef.close();
    this.popupRef = null;
  }

  // Please note that visual is an arrow function in order to capture `this`.
  public visual = (e: AxisLabelVisualArgs): any => {
    // Create the default label visual
    const visual = e.createVisual();

    // Set the text on a custom `tooltip` field.
    (<any>visual).tooltip = e.value;

    if (this.chartDatas.title == 'Top 10 Most Generated Alerts') {
      console.log(e);

      this.showTooltipPopup = true;
      (<any>visual).tooltip = this.alertsMap.get(e.value);
    }

    return visual;
  };

  prepareTooltipDataForMostGeneratedAlertsChart(chartDatas: any) {
    let numOfAlertTypes = chartDatas.categories.length;
    for (let i = 0; i < numOfAlertTypes; i++) {
      this.alertsMap.set(chartDatas.categories[i], chartDatas.descriptions[i]);
    }
    console.log(this.alertsMap);
  }
  onSeriesClick(e) {
    console.log(e);
    this.centerVal = e.dataItem.field + ' - ' + e.dataItem.value;
  }

  public borderSettings = (point: any) => {
    return {
      color: 'white', // Use borderColor from the data
      width: 1  // Set border width
    };
  };

  public checkColor(point): string {
    // console.log(this.chartDatas)
    let colorCode: any = {
      Q1: '#1976d2',
      Q2: '#1976d2',
      Q3: '#1976d2',
      Q4: '#1976d2'
    };
    console.log(colorCode[point.category]);
    return colorCode[point.category];
  }
}
