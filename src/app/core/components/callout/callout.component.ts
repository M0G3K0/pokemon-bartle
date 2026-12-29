import { Component, Input } from '@angular/core';

@Component({
	selector: 'pb-callout',
	standalone: true,
	template: `@if (heading) { <h4 class="callout-title">{{ heading }}</h4> }<ng-content></ng-content>`,
	styles: [`
		:host { display: flex; flex-direction: column; gap: var(--pb-spacing-xs); padding: var(--pb-spacing-sm); background: var(--pb-background-callout); border-inline-start: var(--pb-spacing-xs) solid var(--pb-callout-border); font-size: var(--pb-font-size-body-sm); }
		.callout-title { font-size: inherit; font-weight: var(--pb-font-weight-bold); margin: 0; padding-bottom: var(--pb-spacing-xs); border-bottom: 1px solid var(--pb-border-default); }
	`]
})
export class CalloutComponent {
	@Input() heading = '';
}
