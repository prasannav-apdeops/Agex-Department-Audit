import { TestBed } from '@angular/core/testing';

import { DepartmentKickOffService } from './department-kick-off.service'

describe('DepartmentKickOffService', () => {
  let service: DepartmentKickOffService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DepartmentKickOffService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
