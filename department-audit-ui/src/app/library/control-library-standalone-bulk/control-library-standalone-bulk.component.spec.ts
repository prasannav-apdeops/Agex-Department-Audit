import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ControlLibraryStandaloneBulkComponent } from './control-library-standalone-bulk.component';

describe('ControlLibraryStandaloneBulkComponent', () => {
  let component: ControlLibraryStandaloneBulkComponent;
  let fixture: ComponentFixture<ControlLibraryStandaloneBulkComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ControlLibraryStandaloneBulkComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ControlLibraryStandaloneBulkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
