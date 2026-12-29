import { Component, ElementRef, EventEmitter, HostListener, Input, Output, ViewChild, inject } from '@angular/core';
import { FormFieldComponent } from '../form-field/form-field.component';
import { IconButtonComponent } from '../icon-button/icon-button.component';

export interface SearchOption { id: number; name: string; accessibleLabel?: string; spriteUrl?: string; }
const IME_KEY_CODE = 229;

@Component({
	selector: 'pb-search-combobox',
	standalone: true,
	imports: [FormFieldComponent, IconButtonComponent],
	templateUrl: './search-combobox.component.html',
	styleUrl: './search-combobox.component.scss'
})
export class SearchComboboxComponent {
	private readonly host = inject(ElementRef<HTMLElement>);
	@Input({ required: true }) controlId = 'search';
	@Input() label = '検索';
	@Input() placeholder = '';
	@Input() query = '';
	@Input() options: readonly SearchOption[] = [];
	@Input() selectedId: number | null = null;
	@Input() suggestionsEnabled = true;
	@Input() showSelectedOption = false;
	@Output() queryChange = new EventEmitter<string>();
	@Output() optionSelected = new EventEmitter<number>();
	@Output() submitted = new EventEmitter<void>();
	@Output() compositionChange = new EventEmitter<boolean>();
	@ViewChild('searchInput') input?: ElementRef<HTMLInputElement>;
	open = false;
	active = -1;
	composing = false;
	@HostListener('focusout', ['$event']) onFocusOut(event: FocusEvent): void {
		if (!(event.relatedTarget instanceof Node) || !this.host.nativeElement.contains(event.relatedTarget)) {
			this.open = false;
			this.active = -1;
		}
	}
	startComposition(): void { this.composing = true; this.compositionChange.emit(true); }
	endComposition(value: string): void { this.composing = false; this.update(value); this.compositionChange.emit(false); }
	get listId(): string { return this.controlId + '-candidates'; }
	get showSuggestions(): boolean { return this.suggestionsEnabled && this.open && this.query.trim() !== '' && (this.selectedId === null || this.showSelectedOption); }
	optionId(index: number): string { return this.controlId + '-candidate-' + index; }
	update(value: string): void {
		if (this.composing) return;
		this.active = -1;
		this.open = true;
		this.queryChange.emit(value);
	}
	choose(option: SearchOption): void {
		if (this.composing) return;
		this.active = -1;
		this.open = false;
		this.optionSelected.emit(option.id);
		this.input?.nativeElement.focus();
	}
	clear(): void { this.update(''); this.input?.nativeElement.focus(); }
	onKey(event: KeyboardEvent): void {
		if (event.isComposing || this.composing || event.keyCode === IME_KEY_CODE) return;
		if (event.key === 'Escape') {
			if (this.showSuggestions) event.preventDefault();
			this.open = false;
			this.active = -1;
			return;
		}
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			if (!this.suggestionsEnabled || !this.options.length || (this.selectedId !== null && !this.showSelectedOption)) return;
			event.preventDefault();
			this.open = true;
			const count = this.options.length;
			this.active = this.active < 0
				? (event.key === 'ArrowDown' ? 0 : count - 1)
				: (this.active + (event.key === 'ArrowDown' ? 1 : -1) + count) % count;
			setTimeout(() => document.getElementById(this.optionId(this.active))?.scrollIntoView({ block: 'nearest' }));
		} else if (event.key === 'Enter') {
			event.preventDefault();
			const option = this.showSuggestions ? this.options[this.active] : undefined;
			if (option) this.choose(option);
			else if (this.selectedId !== null) this.submitted.emit();
		}
	}
}
