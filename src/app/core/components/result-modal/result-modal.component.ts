import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ModalComponent } from '../modal/modal.component';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { IconButtonComponent } from '../icon-button/icon-button.component';

@Component({
	selector: 'pb-result-modal',
	standalone: true,
	imports: [ModalComponent, ButtonComponent, IconComponent, IconButtonComponent],
	templateUrl: './result-modal.component.html',
	styleUrl: './result-modal.component.scss'
})
export class ResultModalComponent {
	@Input() isOpen = false;
	@Input() won = false;
	@Input() surrendered = false;
	@Input() shareEnabled = false;
	@Output() playAgain = new EventEmitter<void>();
	@Output() share = new EventEmitter<void>();
	@Output() closed = new EventEmitter<void>();
}
