import { Component, Input } from '@angular/core';

@Component({
	selector: 'pb-effectiveness-row', standalone: true,
	template: `<div class="row"><strong>×{{ multiplier }}</strong><div class="types"><ng-content></ng-content></div></div>`,
	styles: [`
		:host { display: block; }
		.row { display: flex; align-items: center; gap: var(--pb-spacing-md); padding: var(--pb-spacing-sm) var(--pb-spacing-md); border-top: 1px solid var(--pb-border-default); }
		strong { min-width: 3rem; font-size: var(--pb-font-size-body-sm); font-weight: var(--pb-font-weight-regular); color: var(--pb-text-secondary); }
		.types { display: flex; flex-wrap: wrap; gap: var(--pb-spacing-xs); }
	`]
})
export class EffectivenessRowComponent { @Input({ required: true }) multiplier = 0; }
