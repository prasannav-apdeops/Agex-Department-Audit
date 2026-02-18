import { Injectable } from '@angular/core';
import { Workbook, Fill, Font, Alignment, Border } from 'exceljs';
import { saveAs } from 'file-saver';

export interface CellStyle {
  fill?: Fill;
  font?: Partial<Font>;
  alignment?: Partial<Alignment>;
  border?: Partial<Border>;
  numFmt?: string;
}

export interface ConditionalFormat {
  condition: (value: any) => boolean;
  style: CellStyle;
}

export interface ColumnConditionalFormatting {
  columnKey: string;
  conditions: ConditionalFormat[];
}

export interface ExcelExportOptions {
  data: any[];
  fileName: string;
  worksheetName?: string;
  title?: string;
  profileName?: string;
  dateTime?: string;
  columns?: Array<{ key: string; width: number }>;
  headers?: string[];
  headerToKeyMap?: { [header: string]: string }; // Add this
  dataMapper?: (item: any) => any[];
  styling?: {
    titleFont?: any;
    headerFont?: any;
    headerFill?: any;
    rowHeight?: number;
  };
  conditionalFormatting?: ColumnConditionalFormatting[];
}

@Injectable({
  providedIn: 'root'
})
export class ExportExcelService {

  constructor() { }

  async exportExcel(options: ExcelExportOptions): Promise<void> {
    const {
      data,
      fileName,
      worksheetName,
      title,
      profileName,
      dateTime,
      columns,
      headers,
      headerToKeyMap, // Add this
      dataMapper,
      styling = this.getDefaultStyling(),
      conditionalFormatting
    } = options;

    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet(worksheetName);

    if (columns) {
      worksheet.columns = columns;
    }

    await this.setupHeader(workbook, worksheet, title, profileName, dateTime, styling);

    if (headers?.length) {
      this.addHeaders(worksheet, headers, styling, columns);
    }

    // Add data rows with conditional formatting and header mapping
    this.addDataRows(worksheet, data, dataMapper, conditionalFormatting, headers, headerToKeyMap);

    await this.downloadFile(workbook, fileName);
  }

  private getDefaultStyling() {
    return {
      titleFont: { size: 14, bold: true },
      headerFont: { bold: true },
      headerFill: { fgColor: { argb: 'FFD9E1F2' } },
      rowHeight: 60
    };
  }

  private async setupHeader(
    workbook: Workbook,
    worksheet: any,
    title: string,
    profileName: string,
    dateTime: string,
    styling: any
  ): Promise<void> {
    // Set column widths
    for (let i = 1; i <= 12; i++) {
      worksheet.getColumn(i).width = 15;
    }

    // Merge header cells
    worksheet.mergeCells('A1:D1');
    worksheet.mergeCells('E1:H1');
    worksheet.mergeCells('I1:L1');

    // Add logo if available
    await this.addLogo(workbook, worksheet, 'assets/images/admo.png');

    // Add title
    const titleCell = worksheet.getCell('E1');
    titleCell.value = title;
    titleCell.font = styling.titleFont;
    titleCell.alignment = { vertical: 'middle', horizontal: 'center' };

    // Add profile and date info
    const infoCell = worksheet.getCell('A1');
    infoCell.font = styling.titleFont;
    infoCell.value = `Report Fetched By: ${profileName}\r\nReport Created On: ${dateTime}`;
    infoCell.alignment = { vertical: 'middle', horizontal: 'right', wrapText: true };

    worksheet.getRow(1).height = styling.rowHeight || 60;
    worksheet.insertRow(2, []);
  }

  private async addLogo(workbook: Workbook, worksheet: any, imageUrl: string): Promise<void> {
    if (!imageUrl) return;
    try {
      const base64 = await this.getBase64ImageFromUrl(imageUrl);
      const imageId = workbook.addImage({
        base64: base64,
        extension: 'jpeg',
      });

      worksheet.addImage(imageId, {
        tl: { col: 10, row: 0.2 },
        ext: { width: 200, height: 70 },
        editAs: 'oneCell'
      });
    } catch (error) {
      console.warn('Failed to add image to Excel:', error);
    }
  }

  private addHeaders(worksheet: any, headers: string[], styling: any, columnsWidths: any): void {
    const headerRow = worksheet.addRow(headers);
    headerRow.font = styling.headerFont;
    headerRow.alignment = { horizontal: 'left' };
    headerRow.eachCell((cell: any) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFD9E1F2' }
      };
      // if (columnsWidths && Array.isArray(columnsWidths)) {
      //   columnsWidths.forEach((column: any, index: number) => {
      //     const columnIndex = index + 1; // Excel columns are 1-based
      //     const worksheetColumn = worksheet.getColumn(columnIndex);
      //     if (column.width && typeof column.width === 'number') {
      //       worksheetColumn.width = column.width;
      //     }
      //   });
      // }
    });
    headerRow.height = 15;
  }

  private addDataRows(
    worksheet: any,
    data: any[],
    dataMapper?: (item: any) => any[],
    conditionalFormatting?: ColumnConditionalFormatting[],
    headers?: string[],
    headerToKeyMap?: { [header: string]: string }
  ): void {
    data.forEach((item: any, rowIndex: number) => {
      const rowData = dataMapper ? dataMapper(item) : Object.values(item);
      const row = worksheet.addRow(rowData);

      // Apply conditional formatting with headers and mapping
      if (conditionalFormatting && headers && headerToKeyMap) {
        this.applyConditionalFormatting(row, item, conditionalFormatting, headers, headerToKeyMap);
      }
    });
  }

  private applyConditionalFormatting(
    row: any,
    item: any,
    conditionalFormatting: ColumnConditionalFormatting[],
    headers: string[],
    headerToKeyMap: { [header: string]: string }
  ): void {
    conditionalFormatting.forEach(formatRule => {
      const columnKey = formatRule.columnKey;
      const value = item[columnKey];

      // Find the column index dynamically
      const columnIndex = this.getColumnIndex(columnKey, headers, headerToKeyMap);

      if (columnIndex !== -1) {
        formatRule.conditions.forEach(condition => {
          if (condition.condition(value)) {
            const cell = row.getCell(columnIndex);
            this.applyCellStyle(cell, condition.style);
          }
        });
      }
    });
  }
  private getColumnIndex(
    columnKey: string,
    headers: string[],
    headerToKeyMap: { [header: string]: string }
  ): number {
    if (!headers || !headerToKeyMap) return -1;

    // Find which header corresponds to our columnKey
    for (let i = 0; i < headers.length; i++) {
      const header = headers[i];
      if (headerToKeyMap[header] === columnKey) {
        return i + 1; // Excel columns are 1-based
      }
    }

    return -1; // Not found
  }
  private applyCellStyle(cell: any, style: CellStyle): void {
    if (style.fill) {
      cell.fill = style.fill;
    }
    if (style.font) {
      cell.font = { ...cell.font, ...style.font };
    }
    if (style.alignment) {
      cell.alignment = { ...cell.alignment, ...style.alignment };
    }
    if (style.border) {
      cell.border = { ...cell.border, ...style.border };
    }
    if (style.numFmt) {
      cell.numFmt = style.numFmt;
    }
  }

  private async downloadFile(workbook: Workbook, fileName: string): Promise<void> {
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    saveAs(blob, fileName);
  }

  private getBase64ImageFromUrl(url: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject('Could not get canvas context');
          return;
        }
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/png').split(',')[1]);
      };
      img.onerror = () => reject('Failed to load image: ' + url);
      img.src = url;
    });
  }

  public formatModifiedDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }

  public headerImageUrl(): string {
    return 'assets/images/admo.png' + '?timestamp=' + Date.now();
  }

  public getRiskStyle(risk: string) {
    const createFillStyle = (color: string) => ({
      type: 'pattern' as const,
      pattern: 'solid' as const,
      fgColor: { argb: color }
    });
    const riskStyles = {
      'Extreme Risk': {
        fill: createFillStyle('FF0000'),
        font: { color: { argb: 'FFFFFFFF' } }
      },
      'Significant Risk': {
        fill: createFillStyle('FFC000'),
      },
      'Moderate Risk': {
        fill: createFillStyle('FFFF00'),
      },
      'Low Risk': {
        fill: createFillStyle('00b050'),
        font: { color: { argb: 'FFFFFFFF' } }
      }
    };
    return riskStyles[risk] || {};
  }
  public getResidualRiskColorClass(risk: string) {
    const createFillStyle = (color: string) => ({
      type: 'pattern' as const,
      pattern: 'solid' as const,
      fgColor: { argb: color }
    });
    const riskStyles = {
      'Active Management': {
        fill: createFillStyle('FF0000'),
        font: { color: { argb: 'FFFFFFFF' } }

      },
      'Continuous Review': {
        fill: createFillStyle('FFC000'),
      },
      'Periodic Monitoring': {
        fill: createFillStyle('FFFF00'),
      },
      'No Major Concern': {
        fill: createFillStyle('00b050'),
        font: { color: { argb: 'FFFFFFFF' } }
      }
    };
    return riskStyles[risk] || {};
  }

  public sortByActiveFlag(a: any, b: any): number {
    return a.activeFlag === 'Y' && b.activeFlag !== 'Y' ? -1 : 1;
  }

  private getNumericPart(id: string): number {
    const lastPart = id.split('/').pop() || '';
    const match = lastPart.match(/\d+/);
    return match ? parseInt(match[0],10) : 0;
  }

  
  public sortResumeData(a: any, b: any): number {
    const activeFlagSort = this.sortByActiveFlag(a, b);
    if (activeFlagSort !== 1) return activeFlagSort;
    const aNum = this.getNumericPart(a.aeRiskUniqueId);
    const bNum = this.getNumericPart(b.aeRiskUniqueId);
    return bNum - aNum;
  }
}

