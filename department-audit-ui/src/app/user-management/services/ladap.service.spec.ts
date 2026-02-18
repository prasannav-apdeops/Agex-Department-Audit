import { TestBed } from '@angular/core/testing';

import { LadapService } from './ladap.service';

describe('LadapService', () => {
  let service: LadapService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LadapService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
