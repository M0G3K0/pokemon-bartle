import { Component, Input } from '@angular/core';
import { ChipComponent } from '../chip/chip.component';

export type FeedbackState = 'green' | 'yellow' | 'gray';

@Component({
	selector: 'pb-feedback-cell', standalone: true, imports: [ChipComponent],
	template: `<span class="feedback" role="img" [class]="state" [attr.aria-label]="accessibleLabel">
		<span aria-hidden="true" class="marker">{{ marker }}</span>
		@if (iconType) { <pb-label-chip aria-hidden="true" [type]="iconType" [label]="value" [iconOnly]="true" size="xs"></pb-label-chip> }
		@else { <span aria-hidden="true">{{ value }}{{ arrow }}</span> }
	</span>`,
	styles: [`
		:host { display: block; min-width: 0; }
		.feedback { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0 var(--pb-spacing-xs); min-height: 2.5rem; padding: var(--pb-spacing-xs); border-radius: var(--pb-radius-sm); font-weight: var(--pb-font-weight-bold); overflow-wrap: anywhere; }
		.green { background: var(--pb-feedback-match-bg); }
		.yellow { background: var(--pb-feedback-near-bg); }
		.gray { background: var(--pb-feedback-miss-bg); }
	`]
})
export class FeedbackCellComponent {
	@Input({ required: true }) state: FeedbackState = 'gray';
	@Input({ required: true }) value = '';
	@Input() label = '';
	@Input() iconType = '';
	@Input() direction: 'up' | 'down' | null = null;
	get marker(): string { return this.state === 'green' ? '○' : this.state === 'yellow' ? '△' : '×'; }
	get arrow(): string { return this.direction === 'up' ? '↑' : this.direction === 'down' ? '↓' : ''; }
	get accessibleLabel(): string {
		const status = this.state === 'green' ? '一致' : this.state === 'yellow' ? '近い' : '違う';
		const direction = this.direction === 'up' ? '正解はより大きい' : this.direction === 'down' ? '正解はより小さい' : '';
		return [this.label, this.value, status, direction].filter(Boolean).join('、');
	}
}
