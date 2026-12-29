import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChipComponent } from './chip.component';

describe('ChipComponent', () => {
	let component: ChipComponent;
	let fixture: ComponentFixture<ChipComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [ChipComponent]
		})
			.compileComponents();

		fixture = TestBed.createComponent(ChipComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('names icon-only chips and uses a dark foreground on light types', () => {
		component.type = 'electric'; component.label = 'でんき'; component.iconOnly = true;
		fixture.detectChanges();
		expect(fixture.nativeElement.getAttribute('aria-label')).toBe('でんき');
		expect(component.usesDarkForeground).toBeTrue();
		component.type = 'ghost';
		expect(component.usesDarkForeground).toBeFalse();
	});
});
