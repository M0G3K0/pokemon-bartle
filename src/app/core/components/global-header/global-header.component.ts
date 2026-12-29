import { Component, HostBinding, Input } from '@angular/core';

@Component({
  selector: 'pb-global-header',
  standalone: true,
  imports: [],
  templateUrl: './global-header.component.html',
  styleUrls: ['./global-header.component.scss', './global-header-responsive.component.scss']
})
export class GlobalHeaderComponent {
  @Input({ required: true }) title!: string;
  @Input() description?: string;
  @Input() variant: 'default' | 'sticky' = 'default';
  @Input() compact = false;

  @HostBinding('class.sticky') get isSticky() {
    return this.variant === 'sticky';
  }
  @HostBinding('class.compact-header') get isCompact() {
    return this.compact;
  }
  @HostBinding('attr.title') readonly nativeTooltip: null = null;
}
