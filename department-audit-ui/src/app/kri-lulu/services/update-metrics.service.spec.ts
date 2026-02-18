import { TestBed } from '@angular/core/testing';

import { UpdateMetricsService } from './update-metrics.service';

describe('UpdateMetricsService', () => {
  let service: UpdateMetricsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UpdateMetricsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
