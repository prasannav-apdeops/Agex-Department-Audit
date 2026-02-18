import { TestBed } from '@angular/core/testing';

import { DepartmentLorService } from './department-lor.service'

describe('DepartmentLorService', () => {
  let service: DepartmentLorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DepartmentLorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
