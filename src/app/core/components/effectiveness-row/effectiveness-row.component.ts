import { Component, Input } from '@angular/core';

@Component({
	selector: 'pb-effectiveness-row', standalone: true,
	template: `<div class="row" [class.no-divider]="!divider"><strong>×{{ multiplier }}</strong><div class="types"><ng-content></ng-content></div></div>`,
	styles: [`
		:host { display: block; }
		.row { display: flex; align-items: center; gap: var(--pb-effectiveness-row-gap, var(--pb-spacing-md)); padding: var(--pb-effectiveness-row-padding-block, var(--pb-spacing-sm)) var(--pb-effectiveness-row-padding-inline, var(--pb-spacing-md)); border-top: 1px solid var(--pb-border-default); }
		strong { flex: 0 0 var(--pb-effectiveness-multiplier-width, 48px); font-size: var(--pb-effectiveness-multiplier-font-size, var(--pb-font-size-body-sm)); font-weight: var(--pb-font-weight-regular); color: var(--pb-text-secondary); white-space: nowrap; }
		.types { display: flex; flex-wrap: wrap; align-items: center; gap: var(--pb-effectiveness-type-gap, var(--pb-spacing-xs)); min-height: var(--pb-chip-compact-size, 24px); }
		.no-divider { border-top: 0; }
	`]
})
export class EffectivenessRowComponent {
	@Input({ required: true }) multiplier = 0;
	@Input() divider = true;
}
