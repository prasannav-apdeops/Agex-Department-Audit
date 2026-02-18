import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ViewKriLuluComponent } from './view-kri-lulu.component';

describe('ViewKriLuluComponent', () => {
  let component: ViewKriLuluComponent;
  let fixture: ComponentFixture<ViewKriLuluComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ViewKriLuluComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewKriLuluComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
