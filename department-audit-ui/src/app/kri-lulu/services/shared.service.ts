import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SharedService {
  public recordLength: string;
  constructor() { }

  public sendDataLength(data) {
    this.recordLength = data;
  }
  public receiveDataLength() {
    return this.recordLength;
  }

}
