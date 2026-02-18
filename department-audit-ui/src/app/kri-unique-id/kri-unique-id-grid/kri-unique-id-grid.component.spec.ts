import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { KriUniqueIdGridComponent } from './kri-unique-id-grid.component';

describe('KriUniqueIdGridComponent', () => {
  let component: KriUniqueIdGridComponent;
  let fixture: ComponentFixture<KriUniqueIdGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ KriUniqueIdGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(KriUniqueIdGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
