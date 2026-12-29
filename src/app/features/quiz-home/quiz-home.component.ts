import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardComponent } from '../../core/components/card/card.component';
import { ChipComponent } from '../../core/components/chip/chip.component';
import { GameHeaderComponent } from '../../core/components/game-header/game-header.component';
import { IconComponent } from '../../core/components/icon/icon.component';
import { GAME_NAMES } from '../../core/game-brand';

@Component({
	selector: 'pb-quiz-home', standalone: true,
	imports: [RouterLink, CardComponent, ChipComponent, GameHeaderComponent, IconComponent],
	template: `
		<pb-game-header [home]="true"></pb-game-header>
		<section class="choices" aria-label="クイズ一覧">
			<a class="choice-link" routerLink="/bartle" aria-label="タイプを当てるゲームで遊ぶ" data-track-name="open-bartle"
				[class.pressed]="pressedGame() === 'bartle'" (pointerdown)="beginPress($event, 'bartle')" (pointerup)="endPress()" (pointercancel)="endPress()" (pointerleave)="endPress()">
				<pb-card padding="md"><div class="choice-title"><div><h2>{{ gameNames.type }}</h2><p class="choice-description">タイプを当てる</p></div><pb-icon class="choice-arrow" name="chevron-right" size="md" aria-hidden="true"></pb-icon></div>
					<div class="preview" aria-hidden="true">
						<div class="preview-hints">
							<div><span class="preview-verdict"><pb-icon name="battle-neutral" size="sm"></pb-icon></span><pb-label-chip type="fire" label="ほのお" [iconOnly]="true" size="s"></pb-label-chip></div>
							<div><span class="preview-verdict"><pb-icon name="battle-effective" size="sm"></pb-icon></span><pb-label-chip type="ground" label="じめん" [iconOnly]="true" size="s"></pb-label-chip></div>
						</div>
						<pb-icon name="chevron-right" size="md"></pb-icon>
						<div class="preview-target"><span class="mystery">?</span></div>
					</div>
				</pb-card>
			</a>
			<a class="choice-link" routerLink="/pokemon-guess" aria-label="ポケモンを当てるゲームで遊ぶ" data-track-name="open-pokemon-guess"
				[class.pressed]="pressedGame() === 'pokemon-guess'" (pointerdown)="beginPress($event, 'pokemon-guess')" (pointerup)="endPress()" (pointercancel)="endPress()" (pointerleave)="endPress()">
				<pb-card padding="md"><div class="choice-title"><div><h2>{{ gameNames.pokemon }}</h2><p class="choice-description">ポケモンを当てる</p></div><pb-icon class="choice-arrow" name="chevron-right" size="md" aria-hidden="true"></pb-icon></div>
					<div class="preview" aria-hidden="true">
						<div class="preview-hints">
							<div><strong>×2</strong><pb-label-chip type="ground" label="じめん" [iconOnly]="true" size="s"></pb-label-chip></div>
							<div><strong>×0.5</strong><pb-label-chip type="electric" label="でんき" [iconOnly]="true" size="s"></pb-label-chip><pb-label-chip type="steel" label="はがね" [iconOnly]="true" size="s"></pb-label-chip></div>
						</div>
						<pb-icon name="chevron-right" size="md"></pb-icon>
						<div class="preview-target pokemon-mystery">
							<span class="mystery pokemon-marker">?</span>
							@if (!silhouetteMissing()) {
								<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png" alt="" width="72" height="72" referrerpolicy="no-referrer" (error)="silhouetteMissing.set(true)">
							}
						</div>
					</div>
				</pb-card>
			</a>
		</section>`,
	styleUrl: './quiz-home.component.scss'
})
export class QuizHomeComponent {
	readonly gameNames = GAME_NAMES;
	readonly silhouetteMissing = signal(false);
	readonly pressedGame = signal<string | null>(null);
	beginPress(event: PointerEvent, game: string): void {
		if (event.pointerType !== 'mouse') this.pressedGame.set(game);
	}
	endPress(): void { this.pressedGame.set(null); }
}
