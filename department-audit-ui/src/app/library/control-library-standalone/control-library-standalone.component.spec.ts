import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ControlLibraryStandaloneComponent } from './control-library-standalone.component';

describe('ControlLibraryStandaloneComponent', () => {
  let component: ControlLibraryStandaloneComponent;
  let fixture: ComponentFixture<ControlLibraryStandaloneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ControlLibraryStandaloneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ControlLibraryStandaloneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
