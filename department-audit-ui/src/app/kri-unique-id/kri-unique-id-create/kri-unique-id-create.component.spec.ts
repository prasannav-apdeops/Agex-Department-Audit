import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { KriUniqueIdCreateComponent } from './kri-unique-id-create.component';

describe('KriUniqueIdCreateComponent', () => {
  let component: KriUniqueIdCreateComponent;
  let fixture: ComponentFixture<KriUniqueIdCreateComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ KriUniqueIdCreateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(KriUniqueIdCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
