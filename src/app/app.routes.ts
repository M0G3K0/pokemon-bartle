import { Routes } from '@angular/router';

export const routes: Routes = [
	{ path: 'style-guide', loadComponent: () => import('./features/style-guide/style-guide.component').then(m => m.StyleGuideComponent) },
	{ path: '', pathMatch: 'full', loadComponent: () => import('./features/quiz-home/quiz-home.component').then(m => m.QuizHomeComponent) },
	{ path: 'bartle', loadComponent: () => import('./features/game/game.component').then(m => m.GameComponent) },
	{ path: 'pokemon-guess', loadComponent: () => import('./features/pokemon-guess/pokemon-guess.component').then(m => m.PokemonGuessComponent) },
];
