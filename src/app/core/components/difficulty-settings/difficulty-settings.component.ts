import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { ModalComponent } from '../modal/modal.component';

export interface DifficultyOption { id: string; title: string; description: string; }

@Component({
	selector: 'pb-difficulty-settings',
	standalone: true,
	imports: [ButtonComponent, ModalComponent],
	template: `
		<pb-modal [isOpen]="isOpen" title="Settings" [showFooter]="true" (close)="cancel()">
			<div class="modal-content">
				@if (confirmation) {
					<p role="status">現在の問題の回答とメモが消えます。新しい問題を始めますか？</p>
					<button pb-button type="button" color="secondary" (click)="confirmation = false">戻る</button>
					<button pb-button type="button" color="primary" (click)="confirm()">新しい問題を始める</button>
				} @else {
				<h3 class="settings-section-title">Difficulty</h3>
				<div class="settings-options" role="group" aria-label="Difficulty">
					@for (option of options; track option.id) {
						<button type="button" class="difficulty-card" [class.selected]="selectedId === option.id"
							[attr.aria-pressed]="selectedId === option.id" [attr.data-track-name]="'select-difficulty-' + option.id" (click)="optionSelected.emit(option.id)">
							<div><div class="difficulty-title">{{ option.title }}</div><div class="difficulty-desc">{{ option.description }}</div></div>
						</button>
					}
				</div>
				}
			</div>
			<div footer class="modal-footer">
				<button pb-button type="button" color="secondary" pattern="filled" data-track-name="cancel-settings" (click)="cancel()">Cancel</button>
				@if (!confirmation) { <button pb-button type="button" color="primary" pattern="filled" data-track-name="apply-settings" (click)="request()">Apply</button> }
			</div>
		</pb-modal>`,
	styleUrl: './difficulty-settings.component.scss'
})
export class DifficultySettingsComponent {
	@Input() isOpen = false;
	@Input({ required: true }) options: readonly DifficultyOption[] = [];
	@Input({ required: true }) selectedId = '';
	@Input() currentId = '';
	@Input() hasProgress = false;
	@Output() optionSelected = new EventEmitter<string>();
	@Output() cancelled = new EventEmitter<void>();
	@Output() applied = new EventEmitter<void>();
	confirmation = false;
	cancel(): void { this.confirmation = false; this.cancelled.emit(); }
	request(): void {
		if (this.hasProgress && this.selectedId !== this.currentId) this.confirmation = true;
		else this.applied.emit();
	}
	confirm(): void {
		if (!this.confirmation) return;
		this.confirmation = false;
		this.applied.emit();
	}
}
