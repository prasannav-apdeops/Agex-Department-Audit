import { TestBed } from '@angular/core/testing';

import { EwsNotificationService } from './ews-notification.service';

describe('EwsNotificationService', () => {
  let service: EwsNotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EwsNotificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
