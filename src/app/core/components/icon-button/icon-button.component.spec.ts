import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IconButtonComponent } from './icon-button.component';

describe('IconButtonComponent', () => {
  let component: IconButtonComponent;
  let fixture: ComponentFixture<IconButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconButtonComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(IconButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('activates with Enter and Space without repeating or scrolling', () => {
    spyOn(component.action, 'emit');
    const host: HTMLElement = fixture.nativeElement;
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }));
    const down = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    host.dispatchEvent(down);
    expect(down.defaultPrevented).toBeTrue();
    host.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
    expect(component.action.emit).toHaveBeenCalledTimes(2);
  });
});
