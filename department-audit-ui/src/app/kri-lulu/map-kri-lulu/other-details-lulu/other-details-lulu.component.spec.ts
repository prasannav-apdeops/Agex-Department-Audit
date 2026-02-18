import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { OtherDetailsLuluComponent } from './other-details-lulu.component';

describe('OtherDetailsLuluComponent', () => {
  let component: OtherDetailsLuluComponent;
  let fixture: ComponentFixture<OtherDetailsLuluComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ OtherDetailsLuluComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OtherDetailsLuluComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
