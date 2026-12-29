import { TestBed } from '@angular/core/testing';
import { DifficultySettingsComponent } from './difficulty-settings.component';

describe('DifficultySettingsComponent', () => {
	it('confirms destructive actions but applies unchanged settings immediately', () => {
		const fixture = TestBed.configureTestingModule({ imports: [DifficultySettingsComponent] }).createComponent(DifficultySettingsComponent);
		const component = fixture.componentInstance;
		component.currentId = '6'; component.selectedId = '6'; component.hasProgress = true;
		spyOn(component.applied, 'emit');
		component.request(); expect(component.applied.emit).toHaveBeenCalledTimes(1);
		component.selectedId = '10'; component.request();
		expect(component.applied.emit).toHaveBeenCalledTimes(1);
		component.confirm(); expect(component.applied.emit).toHaveBeenCalledTimes(2);
		component.request(); component.cancel(); component.confirm();
		expect(component.applied.emit).toHaveBeenCalledTimes(2);
	});
	it('renders only supplied options and communicates selection', () => {
		const fixture = TestBed.configureTestingModule({ imports: [DifficultySettingsComponent] }).createComponent(DifficultySettingsComponent);
		const component = fixture.componentInstance;
		component.options = [{ id: 'normal', title: 'NORMAL', description: '10 Turns.' }, { id: 'master', title: 'MASTER', description: '6 Turns.' }];
		component.selectedId = 'normal';
		let selected = '';
		component.optionSelected.subscribe(value => selected = value);
		fixture.detectChanges();
		const buttons = fixture.nativeElement.querySelectorAll('.difficulty-card');
		expect(buttons.length).toBe(2);
		expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
		buttons[1].click();
		expect(selected).toBe('master');
	});
});
