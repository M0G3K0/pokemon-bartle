import { Component } from '@angular/core';

@Component({
	selector: 'pb-game-credits',
	standalone: true,
	template: `<footer class="credits">
		<p>©2025 Pokémon. ©1995-2025 Nintendo/Creatures Inc./GAME FREAK inc.</p>
		<p>本サイトでは、「Pokémon Game Sound Library」の利用規約に同意したうえで、当サイトで配布された音源を利用しています。</p>
		<p>ポケモンのデータ：<a href="https://pokeapi.co/" target="_blank" rel="noopener noreferrer">PokéAPI</a>／スプライト：<a href="https://github.com/PokeAPI/sprites" target="_blank" rel="noopener noreferrer">PokéAPI Sprites</a></p>
		<p>当サイトは個人が運営するファンサイトであり、株式会社ポケモン様を始めとした公式団体とは一切関係ありません。</p>
	</footer>`,
	styles: [`
		.credits { color: var(--pb-text-muted); font-size: var(--pb-font-size-body-xs); line-height: var(--pb-line-height-relaxed); border-top: 1px solid var(--pb-border-default); padding-top: var(--pb-spacing-md); margin-top: var(--pb-spacing-sm); }
		a { text-decoration: underline; }
	`]
})
export class GameCreditsComponent {}
