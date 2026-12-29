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
    '[attr.title]': 'tooltip || label',
    'role': 'button',
    'tabindex': '0'
  }
})
export class IconButtonComponent {
  @Input() label = 'Button';
  @Input() tooltip = '';
  @Input() variant: IconButtonVariant = 'ghost';
  @Input() icon?: string;
  @Input() size: 's' | 'm' = 'm';
  @Input() shape: 'circle' | 'square' = 'circle';

  @Output() action = new EventEmitter<void>();

  onEnter(event: Event) {
    if (!(event as KeyboardEvent).repeat) this.action.emit();
  }

  onSpaceDown(event: Event) { event.preventDefault(); }

  onSpaceUp(event: Event) {
    event.preventDefault();
    this.action.emit();
  }

  get hostClasses(): string {
    const classes: string[] = [this.variant, this.shape, `size-${this.size}`];
    return classes.join(' ');
  }
}
