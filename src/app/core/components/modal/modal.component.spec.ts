import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalComponent } from './modal.component';

describe('ModalComponent', () => {
	let component: ModalComponent;
	let fixture: ComponentFixture<ModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [ModalComponent]
		})
			.compileComponents();

		fixture = TestBed.createComponent(ModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('blocks Escape and backdrop dismissal when dismissible is false', () => {
		fixture.componentRef.setInput('dismissible', false);
		fixture.detectChanges();
		fixture.componentRef.setInput('isOpen', true);
		fixture.detectChanges();
		spyOn(component.close, 'emit');
		const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
		const cancel = new Event('cancel', { cancelable: true });
		dialog.dispatchEvent(cancel);
		dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		expect(cancel.defaultPrevented).toBeTrue();
		expect(dialog.open).toBeTrue();
		expect(component.close.emit).not.toHaveBeenCalled();
		fixture.componentRef.setInput('isOpen', false);
		fixture.detectChanges();
	});
});
