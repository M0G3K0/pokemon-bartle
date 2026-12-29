import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardComponent } from '../../core/components/card/card.component';
import { ChipComponent } from '../../core/components/chip/chip.component';
import { GameHeaderComponent } from '../../core/components/game-header/game-header.component';
import { IconComponent } from '../../core/components/icon/icon.component';

@Component({
	selector: 'pb-quiz-home', standalone: true,
	imports: [RouterLink, CardComponent, ChipComponent, GameHeaderComponent, IconComponent],
	template: `
		<pb-game-header [home]="true"></pb-game-header>
		<section class="choices" aria-label="クイズ一覧">
			<a class="choice-link" routerLink="/bartle" aria-label="タイプを当てるゲームで遊ぶ" data-track-name="open-bartle">
				<pb-card padding="md"><div class="choice-title"><h2>タイプを当てる</h2><pb-icon class="choice-arrow" name="chevron-right" size="md" aria-hidden="true"></pb-icon></div>
					<div class="preview" aria-hidden="true">
						<div class="preview-types"><span class="attack-symbol">⚔️</span><pb-label-chip type="fire" label="ほのお" [iconOnly]="true" size="touch"></pb-label-chip></div>
						<pb-icon name="chevron-right" size="md"></pb-icon>
						<div class="preview-target"><span class="mystery">?</span></div>
					</div>
				</pb-card>
			</a>
			<a class="choice-link" routerLink="/pokemon-guess" aria-label="ポケモンを当てるゲームで遊ぶ" data-track-name="open-pokemon-guess">
				<pb-card padding="md"><div class="choice-title"><h2>ポケモンを当てる</h2><pb-icon class="choice-arrow" name="chevron-right" size="md" aria-hidden="true"></pb-icon></div>
					<div class="preview" aria-hidden="true">
						<div class="preview-types"><pb-label-chip type="ground" label="じめん" [iconOnly]="true" size="touch"></pb-label-chip><pb-label-chip type="electric" label="でんき" [iconOnly]="true" size="touch"></pb-label-chip><pb-label-chip type="steel" label="はがね" [iconOnly]="true" size="touch"></pb-label-chip></div>
						<pb-icon name="chevron-right" size="md"></pb-icon>
						<div class="preview-target pokemon-mystery"><span class="mystery pokemon-marker">?</span><img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png" alt="" width="72" height="72" referrerpolicy="no-referrer" (error)="$any($event.target).style.display = 'none'"></div>
					</div>
				</pb-card>
			</a>
		</section>`,
	styleUrl: './quiz-home.component.scss'
})
export class QuizHomeComponent {}
