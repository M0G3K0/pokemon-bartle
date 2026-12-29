import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SwitchComponent } from './switch.component';

describe('SwitchComponent', () => {
	let component: SwitchComponent;
	let fixture: ComponentFixture<SwitchComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SwitchComponent]
		})
			.compileComponents();

		fixture = TestBed.createComponent(SwitchComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('reports its state and supports keyboard toggling', () => {
		fixture.componentRef.setInput('accessibleLabel', 'Sound');
		fixture.detectChanges();
		fixture.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
		fixture.detectChanges();
		expect(fixture.nativeElement.getAttribute('aria-checked')).toBe('true');
		expect(fixture.nativeElement.getAttribute('aria-label')).toBe('Sound');
	});
});
