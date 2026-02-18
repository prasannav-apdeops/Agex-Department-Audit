import { TestBed } from '@angular/core/testing';

import { DepartmentScoreCardService } from './department-score-card.service'

describe('DepartmentScoreCardService', () => {
  let service: DepartmentScoreCardService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DepartmentScoreCardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
