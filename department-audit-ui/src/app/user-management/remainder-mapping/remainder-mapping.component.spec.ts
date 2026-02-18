import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RemainderMappingComponent } from './remainder-mapping.component';

describe('RemainderMappingComponent', () => {
  let component: RemainderMappingComponent;
  let fixture: ComponentFixture<RemainderMappingComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RemainderMappingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RemainderMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
