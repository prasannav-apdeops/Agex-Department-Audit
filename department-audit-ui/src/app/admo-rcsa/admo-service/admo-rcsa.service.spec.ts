import { TestBed } from '@angular/core/testing';

import { AdmoRCSAService } from './admo-rcsa.service';

describe('AdmoRCSAService', () => {
  let service: AdmoRCSAService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdmoRCSAService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
