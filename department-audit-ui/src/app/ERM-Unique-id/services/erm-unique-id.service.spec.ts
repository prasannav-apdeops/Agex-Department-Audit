import { TestBed } from '@angular/core/testing';

import { ErmUniqueIdService } from './erm-unique-id.service';

describe('ErmUniqueIdService', () => {
  let service: ErmUniqueIdService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ErmUniqueIdService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
