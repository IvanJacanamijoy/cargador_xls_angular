import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BatchSelectorComponent } from './batch-selector.component';

describe('BatchSelectorComponent', () => {
  let component: BatchSelectorComponent;
  let fixture: ComponentFixture<BatchSelectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BatchSelectorComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BatchSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
