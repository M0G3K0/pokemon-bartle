import { TestBed } from '@angular/core/testing';
import { SearchComboboxComponent } from './search-combobox.component';

describe('SearchComboboxComponent', () => {
	it('does not emit or submit partial IME composition and commits the final value', () => {
		const fixture = TestBed.createComponent(SearchComboboxComponent);
		fixture.componentRef.setInput('query', 'えねこ');
		fixture.componentRef.setInput('selectedId', 1);
		fixture.detectChanges();
		const component = fixture.componentInstance;
		spyOn(component.queryChange, 'emit'); spyOn(component.submitted, 'emit');
		const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
		input.dispatchEvent(new CompositionEvent('compositionstart'));
		input.value = 'えねころろ'; input.dispatchEvent(new Event('input'));
		fixture.detectChanges();
		expect(input.value).toBe('えねころろ');
		expect(component.queryChange.emit).not.toHaveBeenCalled();
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true }));
		expect(component.submitted.emit).not.toHaveBeenCalled();
		input.dispatchEvent(new CompositionEvent('compositionend'));
		expect(component.queryChange.emit).toHaveBeenCalledWith('えねころろ');
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
		expect(component.submitted.emit).toHaveBeenCalled();
		fixture.destroy();
	});
	it('keeps the list open when focus moves from input to a candidate', () => {
		const fixture = TestBed.createComponent(SearchComboboxComponent);
		fixture.componentRef.setInput('query', 'ウパー');
		fixture.componentRef.setInput('options', [{ id: 1, name: '通常' }, { id: 2, name: 'パルデア' }]);
		fixture.detectChanges();
		const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
		input.focus(); fixture.detectChanges();
		const option = fixture.nativeElement.querySelector('[role="option"]') as HTMLButtonElement;
		expect(option.tabIndex).toBe(0);
		input.dispatchEvent(new FocusEvent('focusout', { relatedTarget: option, bubbles: true }));
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelectorAll('[role="option"]').length).toBe(2);
		fixture.destroy();
	});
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

	it('does not expose suggestions in exact-entry mode', () => {
		const fixture = TestBed.createComponent(SearchComboboxComponent);
		fixture.componentRef.setInput('controlId', 'exact-search');
		fixture.componentRef.setInput('query', 'ぴか');
		fixture.componentRef.setInput('options', [{ id: 1, name: 'ピカチュウ' }]);
		fixture.componentRef.setInput('suggestionsEnabled', false);
		fixture.detectChanges();
		const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
		input.focus();
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('[role="listbox"]')).toBeNull();
		expect(input.getAttribute('role')).toBe('combobox');
		expect(input.getAttribute('aria-expanded')).toBe('false');
		const clear = fixture.nativeElement.querySelector('pb-icon-button.clear-search');
		expect(clear.classList.contains('circle')).toBeTrue();
		spyOn(fixture.componentInstance.queryChange, 'emit');
		clear.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
		expect(fixture.componentInstance.queryChange.emit).toHaveBeenCalledWith('');
		fixture.destroy();
	});

	it('can display a single selected exact option and emit a direct choice', () => {
		const fixture = TestBed.createComponent(SearchComboboxComponent);
		fixture.componentRef.setInput('controlId', 'exact-choice');
		fixture.componentRef.setInput('query', 'コダック');
		fixture.componentRef.setInput('options', [{ id: 54, name: 'コダック' }]);
		fixture.componentRef.setInput('selectedId', 54);
		fixture.componentRef.setInput('showSelectedOption', true);
		spyOn(fixture.componentInstance.optionSelected, 'emit');
		fixture.detectChanges();
		const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
		input.focus();
		fixture.detectChanges();
		fixture.nativeElement.querySelector('[role="option"]').click();
		expect(fixture.componentInstance.optionSelected.emit).toHaveBeenCalledWith(54);
		fixture.destroy();
	});
});
