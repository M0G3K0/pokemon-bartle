import { Component, Input } from '@angular/core';

@Component({
	selector: 'pb-form-field', standalone: true,
	template: `<label [class.visually-hidden]="hideLabel" [attr.for]="controlId">{{ label }}</label><ng-content></ng-content>@if (hint) { <small [id]="hintId">{{ hint }}</small> }`,
	styles: [`:host { display: grid; gap: var(--pb-spacing-xs); } label { font-weight: var(--pb-font-weight-bold); } small { color: var(--pb-text-secondary); } .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }`]
})
export class FormFieldComponent {
	@Input({ required: true }) controlId = '';
	@Input({ required: true }) label = '';
	@Input() hideLabel = false;
	@Input() hint = '';
	get hintId(): string { return `${this.controlId}-hint`; }
}
