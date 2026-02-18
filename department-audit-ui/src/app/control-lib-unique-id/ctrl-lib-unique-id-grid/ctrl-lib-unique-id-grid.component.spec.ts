import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CtrlLibUniqueIdGridComponent } from './ctrl-lib-unique-id-grid.component';

describe('CtrlLibUniqueIdGridComponent', () => {
  let component: CtrlLibUniqueIdGridComponent;
  let fixture: ComponentFixture<CtrlLibUniqueIdGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CtrlLibUniqueIdGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CtrlLibUniqueIdGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
