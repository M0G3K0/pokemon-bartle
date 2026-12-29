import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PokemonGuessComponent, displayPokemonName } from './pokemon-guess.component';
import { startGame } from './pokemon-guess';

describe('PokemonGuessComponent', () => {
	beforeEach(() => TestBed.configureTestingModule({ imports: [PokemonGuessComponent], providers: [provideRouter([])] }));
	it('requires an explicit valid selection and removes answered candidates', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		const answer = component.pool.find(item => item.name === 'クスネ')!;
		const guess = component.pool.find(item => item.name === 'ポチエナ')!;
		component.state.set(startGame(answer, 6, Date.now()));
		component.updateQuery('ぽち');
		expect(component.matches().map(item => item.id)).toContain(guess.id);
		component.submit();
		expect(component.state().guesses.length).toBe(0);
		component.select(String(guess.id)); component.submit();
		expect(component.state().guesses.length).toBe(1);
		component.updateQuery('ポチエナ');
		expect(component.matches().length).toBe(0);
		fixture.destroy();
	});
	it('finishes on a correct answer and starts a fresh round', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		const answer = component.pool.find(item => item.name === 'クスネ')!;
		component.state.set(startGame(answer, 6, Date.now()));
		component.updateQuery(answer.name); component.select(String(answer.id)); component.submit();
		expect(component.state().status).toBe('won');
		component.next();
		expect(component.state().status).toBe('playing');
		expect(component.state().guesses.length).toBe(0);
		fixture.destroy();
	});
	it('preserves the current round when settings are cancelled and resets only on apply', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		const answer = component.pool.find(item => item.name === 'クスネ')!;
		const guess = component.pool.find(item => item.name === 'ポチエナ')!;
		component.state.set(startGame(answer, 10, Date.now()));
		component.limit.set(10);
		component.updateQuery(guess.name); component.select(String(guess.id)); component.submit();
		component.openSettings(); component.pendingLimit.set(6); component.settingsOpen.set(false);
		expect(component.state().guesses.length).toBe(1);
		component.openSettings(); component.pendingLimit.set(6); component.applySettings();
		expect(component.state().limit).toBe(6);
		expect(component.state().guesses.length).toBe(0);
		fixture.destroy();
	});
	it('keeps an all-matching different Pokemon incorrect', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		const answer = component.pool.find(item => item.name === 'サワムラー')!;
		const guess = component.pool.find(item => item.name === 'エビワラー')!;
		component.state.set(startGame(answer, 10, Date.now()));
		component.updateQuery(guess.name); component.select(String(guess.id)); component.submit();
		fixture.detectChanges();
		expect(component.state().status).toBe('playing');
		expect(fixture.nativeElement.querySelector('.pokemon-cell img').getAttribute('alt')).toBe('エビワラー');
		expect(fixture.nativeElement.querySelector('.pokemon-cell').textContent).toContain('不正解');
		component.markSpriteMissing(guess.id);
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('.sprite-fallback').textContent).toBe('エビワラー');
		fixture.destroy();
	});
	it('shows the specified number of remaining slots and no live timer', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		const answer = component.pool.find(item => item.name === 'クスネ')!;
		component.state.set(startGame(answer, 6, Date.now()));
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelectorAll('.empty-slot').length).toBe(6);
		expect(fixture.nativeElement.querySelectorAll('.empty-slot:first-child td').length).toBe(36);
		expect(fixture.nativeElement.querySelector('.game-meta')).toBeNull();
		const guess = component.pool.find(item => item.name === 'ポチエナ')!;
		component.updateQuery(guess.name); component.select(String(guess.id)); component.submit();
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelectorAll('.empty-slot').length).toBe(5);
		expect(fixture.nativeElement.querySelectorAll('.guess-row').length).toBe(1);
		fixture.destroy();
	});
	it('defaults to six turns and selects an unambiguous exact name automatically', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		expect(component.state().limit).toBe(6);
		component.updateQuery('ぴか');
		expect(component.selection()).toBeNull();
		component.updateQuery('ぴかちゅう');
		expect(component.selection()).not.toBeNull();
		fixture.destroy();
	});

	it('accepts both short and official form names while preserving form identity', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		const form = component.pool.find(item => item.name === 'ライチュウ（アローラのすがた）')!;
		component.updateQuery('アローラライチュウ');
		expect(component.selection()).toBe(form.id);
		component.updateQuery(form.name);
		expect(component.selection()).toBe(form.id);
		expect(displayPokemonName('ケンタロス（パルデアのすがた・ブレイズしゅ）')).toBe('パルデアケンタロス（ブレイズしゅ）');
		expect(new Set(component.pool.map(item => displayPokemonName(item.name))).size).toBe(component.pool.length);
		fixture.destroy();
	});
});
