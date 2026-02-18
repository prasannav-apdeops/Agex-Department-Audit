import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { BulkUserCreationComponent } from './bulk-user-creation.component';

describe('BulkUserCreationComponent', () => {
  let component: BulkUserCreationComponent;
  let fixture: ComponentFixture<BulkUserCreationComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ BulkUserCreationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BulkUserCreationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
