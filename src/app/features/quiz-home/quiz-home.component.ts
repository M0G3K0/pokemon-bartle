import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardComponent } from '../../core/components/card/card.component';
import { ChipComponent } from '../../core/components/chip/chip.component';
import { FeedbackCellComponent } from '../../core/components/feedback-cell/feedback-cell.component';
import { GlobalHeaderComponent } from '../../core/components/global-header/global-header.component';

@Component({
	selector: 'pb-quiz-home', standalone: true,
	imports: [RouterLink, CardComponent, ChipComponent, FeedbackCellComponent, GlobalHeaderComponent],
	template: `
		<pb-global-header title="Pokémon Bartle"></pb-global-header>
		<section class="choices" aria-label="クイズ一覧">
			<a class="choice-link" routerLink="/bartle" aria-label="タイプを当てるゲームで遊ぶ" data-track-name="open-bartle">
				<pb-card padding="md"><div class="choice-title"><h2>タイプを当てる</h2><span aria-hidden="true">えらぶ ›</span></div>
					<div class="preview" aria-hidden="true">
						<div class="preview-row"><span class="preview-label">相手のタイプ</span><span class="mystery">?</span><span class="mystery">?</span></div>
						<div class="preview-row"><span class="preview-label">こうげき</span><pb-label-chip type="fire" label="ほのお" [iconOnly]="true"></pb-label-chip><span>▶</span><strong>×2</strong></div>
					</div>
				</pb-card>
			</a>
			<a class="choice-link" routerLink="/pokemon-guess" aria-label="ポケモンを当てるゲームで遊ぶ" data-track-name="open-pokemon-guess">
				<pb-card padding="md"><div class="choice-title"><h2>ポケモンを当てる</h2><span aria-hidden="true">えらぶ ›</span></div>
					<div class="preview" aria-hidden="true">
						<div class="preview-row"><span class="preview-label">相性</span><strong>×2</strong><pb-label-chip type="fighting" label="かくとう" [iconOnly]="true"></pb-label-chip><pb-label-chip type="bug" label="むし" [iconOnly]="true"></pb-label-chip><pb-label-chip type="fairy" label="フェアリー" [iconOnly]="true"></pb-label-chip></div>
						<div class="preview-row"><span class="preview-label">ポチエナ</span><pb-feedback-cell state="gray" value="3" direction="up"></pb-feedback-cell><pb-feedback-cell state="yellow" value="220" direction="up"></pb-feedback-cell><pb-feedback-cell state="green" value="あく" iconType="dark"></pb-feedback-cell></div>
					</div>
				</pb-card>
			</a>
		</section>`,
	styleUrl: './quiz-home.component.scss'
})
export class QuizHomeComponent {}
