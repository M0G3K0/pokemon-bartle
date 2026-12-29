import { Component, Input, Output, EventEmitter, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
	selector: 'pb-switch',
	standalone: true,
	imports: [CommonModule],
	templateUrl: './switch.component.html',
	styleUrls: ['./switch.component.scss', './switch-responsive.component.scss'],
	host: {
		'[class.checked]': 'checked',
		'[class.disabled]': 'disabled',
		'[class.size-sm]': 'size === "sm"',
		'[class.compact]': 'compact',
		'role': 'switch',
		'[attr.aria-label]': 'accessibleLabel || label || null',
		'[attr.aria-checked]': 'checked',
		'[attr.aria-disabled]': 'disabled',
		'[attr.tabindex]': 'disabled ? -1 : 0',
		'(click)': 'toggle()',
		'(keydown.space)': 'onKey($event)',
		'(keydown.enter)': 'onKey($event)'
	},
	providers: [
		{
			provide: NG_VALUE_ACCESSOR,
			useExisting: forwardRef(() => SwitchComponent),
			multi: true
		}
	]
})
export class SwitchComponent implements ControlValueAccessor {
	@Input() checked = false;
	@Input() disabled = false;
	@Input() label = '';
	@Input() size: 'md' | 'sm' = 'md';
	@Input() accessibleLabel = '';
	@Input() compact = false;

	@Output() checkedChange = new EventEmitter<boolean>();

	// eslint-disable-next-line @typescript-eslint/no-empty-function
	private onChange: (value: boolean) => void = () => { };
	// eslint-disable-next-line @typescript-eslint/no-empty-function
	private onTouched: () => void = () => { };

	toggle() {
		if (!this.disabled) {
			this.checked = !this.checked;
			this.checkedChange.emit(this.checked);
			this.onChange(this.checked);
			this.onTouched();
		}
	}

	onKey(event: Event): void {
		event.preventDefault();
		if (!(event as KeyboardEvent).repeat) this.toggle();
	}

	// ControlValueAccessor implementation
	writeValue(value: boolean): void {
		this.checked = value;
	}

	registerOnChange(fn: (value: boolean) => void): void {
		this.onChange = fn;
	}

	registerOnTouched(fn: () => void): void {
		this.onTouched = fn;
	}

	setDisabledState(isDisabled: boolean): void {
		this.disabled = isDisabled;
	}
}
