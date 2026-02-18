import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CreateBulkControlComponent } from './create-bulk-control.component';

describe('CreateBulkControlComponent', () => {
  let component: CreateBulkControlComponent;
  let fixture: ComponentFixture<CreateBulkControlComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateBulkControlComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateBulkControlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
