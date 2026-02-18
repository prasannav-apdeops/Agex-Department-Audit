import { TestBed } from '@angular/core/testing';

import { RiskMonitorService } from './risk-monitor.service';

describe('RiskMonitorService', () => {
  let service: RiskMonitorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RiskMonitorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
