import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AudioService } from '../../services/audio.service';
import { GlobalHeaderComponent } from '../global-header/global-header.component';
import { IconButtonComponent } from '../icon-button/icon-button.component';
import { IconComponent } from '../icon/icon.component';

@Component({
	selector: 'pb-game-header',
	standalone: true,
	imports: [RouterLink, GlobalHeaderComponent, IconButtonComponent, IconComponent],
	template: `
		<pb-global-header title="Pokémon Bartle" variant="sticky" [compact]="true">
			<a leading routerLink="/" class="back" aria-label="クイズ選択に戻る" data-track-name="back-to-quiz-home">
				<pb-icon name="chevron-right" size="sm" aria-hidden="true"></pb-icon>
			</a>
			<div actions class="actions">
				@if (reference) {
					<pb-icon-button icon="reference" label="Reference" size="s" (action)="openReference.emit()"></pb-icon-button>
				}
				<button type="button" class="sound" [attr.aria-pressed]="audio.soundEnabled()" aria-label="Sound" data-track-name="toggle-sound" (click)="toggleSound()">
					<pb-icon [name]="audio.soundEnabled() ? 'volume-on' : 'volume-off'" size="sm" aria-hidden="true"></pb-icon>
					<span>Sound</span>
				</button>
				<pb-icon-button icon="help-circle" label="Help" size="s" (action)="openHelp.emit()"></pb-icon-button>
				<pb-icon-button icon="settings" label="Settings" size="s" (action)="openSettings.emit()"></pb-icon-button>
			</div>
		</pb-global-header>`,
	styleUrl: './game-header.component.scss'
})
export class GameHeaderComponent {
	readonly audio = inject(AudioService);
	@Input() reference = false;
	@Output() openHelp = new EventEmitter<void>();
	@Output() openSettings = new EventEmitter<void>();
	@Output() openReference = new EventEmitter<void>();
	toggleSound(): void {
		this.audio.toggleSound();
		if (!this.audio.soundEnabled()) this.audio.stopWinSound();
	}
}
