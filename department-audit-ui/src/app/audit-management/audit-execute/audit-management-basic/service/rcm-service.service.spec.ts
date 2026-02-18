import { TestBed } from '@angular/core/testing';

import { RcmService } from './rcm-service.service';

describe('RcmService', () => {
  let service: RcmService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RcmService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
