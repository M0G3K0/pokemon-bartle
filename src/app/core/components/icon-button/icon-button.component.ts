import { Component, Input, Output, EventEmitter } from '@angular/core';

export type IconButtonVariant = 'ghost' | 'outline';

@Component({
  selector: 'pb-icon-button',
  standalone: true,
  imports: [],
  templateUrl: './icon-button.component.html',
  styleUrl: './icon-button.component.scss',
  host: {
    '[class]': 'hostClasses',
    '(click)': 'action.emit()',
    '(keydown.enter)': 'onEnter($event)',
    '(keydown.space)': 'onSpaceDown($event)',
    '(keyup.space)': 'onSpaceUp($event)',
    '[attr.aria-label]': 'label',
    'role': 'button',
    'tabindex': '0'
  }
})
export class IconButtonComponent {
  @Input() label = 'Button';
  @Input() variant: IconButtonVariant = 'ghost';
  @Input() icon?: string;
  @Input() size: 's' | 'm' = 'm';
  @Input() shape: 'circle' | 'square' = 'circle';

  @Output() action = new EventEmitter<void>();

  onEnter(event: KeyboardEvent) {
    if (!event.repeat) this.action.emit();
  }

  onSpaceDown(event: KeyboardEvent) { event.preventDefault(); }

  onSpaceUp(event: KeyboardEvent) {
    event.preventDefault();
    this.action.emit();
  }

  get hostClasses(): string {
    const classes: string[] = [this.variant, this.shape, `size-${this.size}`];
    return classes.join(' ');
  }
}
