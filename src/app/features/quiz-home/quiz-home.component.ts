import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent } from '../../core/components/button/button.component';
import { CardComponent } from '../../core/components/card/card.component';
import { GlobalHeaderComponent } from '../../core/components/global-header/global-header.component';

@Component({
	selector: 'pb-quiz-home', standalone: true,
	imports: [RouterLink, ButtonComponent, CardComponent, GlobalHeaderComponent],
	template: `
		<pb-global-header title="Pokémon Bartle" description="クイズを選ぼう"></pb-global-header>
		<section class="choices" aria-label="クイズ一覧">
			<pb-card padding="md"><h2>タイプを当てる</h2><p>攻撃の相性を調べて、相手のタイプを推理しよう。</p><a pb-button routerLink="/bartle" aria-label="タイプを当てるゲームで遊ぶ" data-track-name="open-bartle">遊ぶ</a></pb-card>
			<pb-card padding="md"><h2>ポケモンを当てる</h2><p>タイプ相性と回答のヒントから、ポケモンと姿を当てよう。</p><a pb-button routerLink="/pokemon-guess" aria-label="ポケモンを当てるゲームで遊ぶ" data-track-name="open-pokemon-guess">遊ぶ</a></pb-card>
		</section>`,
	styles: [`.choices { display: grid; gap: 1rem; max-width: 40rem; margin: auto; padding: 1rem; } h2 { font-size: 1.25rem; font-weight: bold; } p { margin: .75rem 0; }`]
})
export class QuizHomeComponent {}
