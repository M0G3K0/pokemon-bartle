import { Component, Input } from '@angular/core';
import { ChipComponent } from '../chip/chip.component';
import { IconComponent } from '../icon/icon.component';

export type FeedbackState = 'green' | 'yellow' | 'gray';

@Component({
	selector: 'pb-feedback-cell', standalone: true, imports: [ChipComponent, IconComponent],
	host: { '[attr.data-feedback]': 'state' },
	template: `<span class="feedback" role="img" [class]="state" [class.table-cell]="tableCell" [attr.aria-label]="accessibleLabel" [title]="accessibleLabel">
		@if (direction) { <pb-icon [name]="direction === 'up' ? 'arrow-up' : 'arrow-down'" size="sm" aria-hidden="true"></pb-icon> }
		@if (iconType) { <pb-label-chip aria-hidden="true" [type]="iconType" [label]="value" [iconOnly]="true" size="xs"></pb-label-chip> }
		@else { <span aria-hidden="true">{{ value }}</span> }
	</span>`,
	styles: [`
		:host { display: block; min-width: 0; }
		.feedback { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--pb-spacing-xs); min-height: 64px; padding: var(--pb-spacing-xs); border-radius: var(--pb-radius-sm); font-weight: var(--pb-font-weight-bold); overflow-wrap: anywhere; }
		.green { background: var(--pb-feedback-match-bg); }
		.yellow { background: var(--pb-feedback-near-bg); }
		.gray { background: var(--pb-feedback-miss-bg); }
		.table-cell { min-height: var(--pb-guess-cell-size, 64px); border-radius: 0; }
	`]
})
export class FeedbackCellComponent {
	@Input({ required: true }) state: FeedbackState = 'gray';
	@Input({ required: true }) value = '';
	@Input() label = '';
	@Input() iconType = '';
	@Input() direction: 'up' | 'down' | null = null;
	@Input() tableCell = false;
	get accessibleLabel(): string {
		const status = this.state === 'green' ? '一致' : this.state === 'yellow' ? '近い' : '違う';
		const direction = this.direction === 'up' ? '正解はより大きい' : this.direction === 'down' ? '正解はより小さい' : '';
		return [this.label, this.value, status, direction].filter(Boolean).join('、');
	}
}
