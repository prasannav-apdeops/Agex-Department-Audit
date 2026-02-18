import { TestBed } from '@angular/core/testing';

import { KendoLoaderService } from './kendo-loader.service';

describe('KendoLoaderService', () => {
  let service: KendoLoaderService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(KendoLoaderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
