import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ViewKriGridLuluComponent } from './view-kri-grid-lulu.component';

describe('ViewKriGridLuluComponent', () => {
  let component: ViewKriGridLuluComponent;
  let fixture: ComponentFixture<ViewKriGridLuluComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ViewKriGridLuluComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewKriGridLuluComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
