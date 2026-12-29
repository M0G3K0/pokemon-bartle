import { TestBed } from '@angular/core/testing';
import { FormFieldComponent } from './form-field.component';

describe('FormFieldComponent', () => {
	it('associates its label with the projected control', () => {
		const fixture = TestBed.createComponent(FormFieldComponent);
		fixture.componentInstance.controlId = 'search';
		fixture.componentInstance.label = '名前';
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('label').getAttribute('for')).toBe('search');
	});
});
