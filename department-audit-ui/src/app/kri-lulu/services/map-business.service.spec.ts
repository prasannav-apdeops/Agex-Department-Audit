import { TestBed } from '@angular/core/testing';

import { MapBusinessService } from './map-business.service';

describe('MapBusinessService', () => {
  let service: MapBusinessService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MapBusinessService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
