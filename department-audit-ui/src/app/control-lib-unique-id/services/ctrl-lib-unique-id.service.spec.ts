import { TestBed } from '@angular/core/testing';

import { CtrlLibUniqueIdService } from './ctrl-lib-unique-id.service';

describe('CtrlLibUniqueIdService', () => {
  let service: CtrlLibUniqueIdService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CtrlLibUniqueIdService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
