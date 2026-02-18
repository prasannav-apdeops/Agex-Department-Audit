import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ControlLibraryStandaloneGridComponent } from './control-library-standalone-grid.component';

describe('ControlLibraryStandaloneGridComponent', () => {
  let component: ControlLibraryStandaloneGridComponent;
  let fixture: ComponentFixture<ControlLibraryStandaloneGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ControlLibraryStandaloneGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ControlLibraryStandaloneGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
