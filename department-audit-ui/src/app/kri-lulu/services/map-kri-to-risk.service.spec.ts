import { TestBed } from '@angular/core/testing';

import { MapKriToRiskService } from './map-kri-to-risk.service';

describe('MapKriToRiskService', () => {
  let service: MapKriToRiskService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MapKriToRiskService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
