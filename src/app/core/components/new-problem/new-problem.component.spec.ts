import { TestBed } from '@angular/core/testing';
import { NewProblemComponent } from './new-problem.component';

describe('NewProblemComponent', () => {
	it('requires confirmation even without guesses', () => {
		const fixture = TestBed.createComponent(NewProblemComponent);
		const component = fixture.componentInstance;
		spyOn(component.surrenderRequested, 'emit');
		component.request();
		expect(component.confirmOpen).toBeTrue();
		expect(component.surrenderRequested.emit).not.toHaveBeenCalled();
		component.confirm();
		expect(component.surrenderRequested.emit).toHaveBeenCalledTimes(1);
	});
	it('keeps progress on cancellation and changes only after an explicit confirmation', () => {
		const fixture = TestBed.createComponent(NewProblemComponent);
		const component = fixture.componentInstance;
		spyOn(component.surrenderRequested, 'emit');
		component.request();
		expect(component.confirmOpen).toBeTrue();
		component.cancel(); component.confirm();
		expect(component.surrenderRequested.emit).not.toHaveBeenCalled();
		component.request(); component.confirm(); component.confirm();
		expect(component.surrenderRequested.emit).toHaveBeenCalledTimes(1);
	});
});
