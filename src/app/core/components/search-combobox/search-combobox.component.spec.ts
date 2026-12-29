import { TestBed } from '@angular/core/testing';
import { SearchComboboxComponent } from './search-combobox.component';

describe('SearchComboboxComponent', () => {
	it('moves through options and emits a selection using the keyboard', () => {
		const fixture = TestBed.createComponent(SearchComboboxComponent);
		fixture.componentRef.setInput('controlId', 'test-search');
		fixture.componentRef.setInput('query', 'ピ');
		fixture.componentRef.setInput('options', [{ id: 1, name: 'ピチュー' }, { id: 2, name: 'ピカチュウ' }]);
		const component = fixture.componentInstance;
		spyOn(component.optionSelected, 'emit');
		fixture.detectChanges();
		const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
		input.focus();
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
		fixture.detectChanges();
		expect(input.getAttribute('aria-activedescendant')).toBe('test-search-candidate-1');
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
		expect(component.optionSelected.emit).toHaveBeenCalledWith(2);
		fixture.destroy();
	});
});
