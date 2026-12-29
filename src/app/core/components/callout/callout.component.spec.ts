import { TestBed } from '@angular/core/testing';
import { CalloutComponent } from './callout.component';

describe('CalloutComponent', () => {
	it('accepts a shared heading without adding a heading to untitled notes', () => {
		const fixture = TestBed.createComponent(CalloutComponent);
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('h4')).toBeNull();
		fixture.componentRef.setInput('heading', '難易度による違い');
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('h4').textContent).toBe('難易度による違い');
		fixture.destroy();
	});
});
