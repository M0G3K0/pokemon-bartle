import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IconComponent } from './icon.component';
import { LucideAngularModule, Menu } from 'lucide-angular';

describe('IconComponent', () => {
	let component: IconComponent;
	let fixture: ComponentFixture<IconComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [IconComponent, LucideAngularModule.pick({ Menu })]
		})
			.compileComponents();

		fixture = TestBed.createComponent(IconComponent);
		component = fixture.componentInstance;
		// IconComponent likely requires an icon name input, but check if it fails first
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('uses token-colored, labelled battle icons without changing ordinary icons', () => {
		fixture.componentRef.setInput('name', 'battle-effective');
		fixture.detectChanges();
		expect(fixture.nativeElement.classList.contains('battle-effective')).toBeTrue();
		expect(fixture.nativeElement.style.getPropertyValue('--pb-icon-mask')).toContain('battle-effective.svg');
		expect(fixture.nativeElement.querySelector('img').alt).toBe('ばつぐん：2倍以上');
		fixture.componentRef.setInput('name', 'home');
		fixture.detectChanges();
		expect(fixture.nativeElement.classList.contains('battle-effective')).toBeFalse();
		expect(fixture.nativeElement.querySelector('img').alt).toBe('home');
	});
});
