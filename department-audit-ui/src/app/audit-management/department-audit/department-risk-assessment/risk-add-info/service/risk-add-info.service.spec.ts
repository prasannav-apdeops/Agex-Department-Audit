import { TestBed } from '@angular/core/testing';

import { RiskAddInfoService } from './risk-add-info.service'

describe('RiskAddInfoService', () => {
  let service: RiskAddInfoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RiskAddInfoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
