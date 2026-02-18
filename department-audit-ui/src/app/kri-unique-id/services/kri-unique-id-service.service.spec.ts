import { TestBed } from '@angular/core/testing';

import { KriUniqueIdServiceService } from './kri-unique-id-service.service';

describe('KriUniqueIdServiceService', () => {
  let service: KriUniqueIdServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(KriUniqueIdServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
