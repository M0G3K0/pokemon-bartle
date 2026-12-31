import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PokemonGuessComponent, displayPokemonName } from './pokemon-guess.component';
import { startGame, submitGuess } from './pokemon-guess';
import { ClipboardService } from '../../core/services/clipboard.service';
import { AudioService } from '../../core/services/audio.service';

describe('PokemonGuessComponent', () => {
	beforeEach(() => { localStorage.removeItem('pokemon-bartle:pokemon'); TestBed.configureTestingModule({ imports: [PokemonGuessComponent], providers: [provideRouter([])] }); });
	it('shows the approved list of eligible forms in help', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		fixture.detectChanges();
		const rows = fixture.nativeElement.querySelectorAll('table[aria-label="出題対象"] tbody tr');
		expect(rows.length).toBe(9);
		expect(rows[0].textContent).toContain('アルセウス・シルヴァディ');
		expect(rows[8].textContent).toContain('リージョンフォーム');
		fixture.destroy();
	});
	it('retains the finished answer when closing and reopening the result', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const game = fixture.componentInstance;
		game.surrender(); fixture.detectChanges();
		const answer = game.state().answer.id;
		game.closeResult(); fixture.detectChanges();
		expect(game.state().status).toBe('surrendered');
		expect(game.state().answer.id).toBe(answer);
		fixture.nativeElement.querySelector('pb-result-controls button').click(); fixture.detectChanges();
		expect(game.resultOpen()).toBeTrue();
		fixture.destroy();
	});
	it('restores exact form, history, difficulty and finished result without replaying sound', () => {
		const first = TestBed.createComponent(PokemonGuessComponent);
		const game = first.componentInstance;
		const target = game.pool.find(item => item.name === 'ライチュウ（アローラのすがた）')!;
		game.limit.set(10); game.state.set(startGame(target, 10, 1));
		game.updateQuery('ポチエナ'); game.submit();
		first.destroy();
		const second = TestBed.createComponent(PokemonGuessComponent);
		expect(second.componentInstance.state().answer.id).toBe(target.id);
		expect(second.componentInstance.state().guesses[0].name).toBe('ポチエナ');
		expect(second.componentInstance.limit()).toBe(10);
		second.componentInstance.updateQuery(target.name); second.componentInstance.submit();
		const share = second.componentInstance.getShareText();
		second.destroy();
		const sound = spyOn(TestBed.inject(AudioService), 'playWinSound');
		const third = TestBed.createComponent(PokemonGuessComponent);
		third.detectChanges();
		expect(third.componentInstance.state().status).toBe('won');
		expect(third.componentInstance.getShareText()).toBe(share);
		expect(sound).not.toHaveBeenCalled();
		expect((third.nativeElement.querySelector('pb-result-modal dialog') as HTMLDialogElement).open).toBeFalse();
		third.nativeElement.querySelector('pb-result-controls button').click(); third.detectChanges();
		expect((third.nativeElement.querySelector('pb-result-modal dialog') as HTMLDialogElement).open).toBeTrue();
		third.destroy();
	});
	it('falls back safely for malformed, old or unknown saved data', () => {
		for (const raw of ['{', JSON.stringify({ version: 0, data: {} }), JSON.stringify({ version: 1, data: { answerId: -1, guesses: [], limit: 6, status: 'playing', startedAt: 1, finishedAt: null } })]) {
			localStorage.setItem('pokemon-bartle:pokemon', raw);
			const fixture = TestBed.createComponent(PokemonGuessComponent);
			expect(fixture.componentInstance.state().status).toBe('playing');
			expect(fixture.componentInstance.state().guesses.length).toBe(0);
			fixture.destroy();
		}
	});
	it('requires a complete exact name and never reveals candidates', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		const answer = component.pool.find(item => item.name === 'クスネ')!;
		const guess = component.pool.find(item => item.name === 'ポチエナ')!;
		component.state.set(startGame(answer, 6, Date.now()));
		component.updateQuery('ぽち');
		expect(component.matches()).toEqual([]);
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('[role="listbox"]')).toBeNull();
		component.submit();
		expect(component.state().guesses.length).toBe(0);
		component.updateQuery(guess.name); component.submit();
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
		component.updateQuery(answer.name); component.submit();
		expect(component.state().status).toBe('won');
		component.next();
		expect(component.state().status).toBe('playing');
		expect(component.state().guesses.length).toBe(0);
		fixture.destroy();
	});
	it('changes to a different Pokemon when requesting an alternative problem', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		spyOn(Math, 'random').and.returnValue(0);
		component.state.set(startGame(component.pool[0], 6, Date.now()));
		component.next(true);
		expect(component.state().answer.id).not.toBe(component.pool[0].id);
		expect(component.state().guesses.length).toBe(0);
		fixture.destroy();
	});
	it('keeps all source rows, but uses only the ordinary representatives and excludes the two partner forms for new rounds', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		expect(component.pool.length).toBe(1186);
		expect(component.newGamePool.length).toBe(1142);
		for (const name of ['ヨワシ', 'イルカマン', 'ギルガルド', 'ジガルデ', 'アルセウス', 'シルヴァディ', 'ポワルン']) {
			const forms = component.newGamePool.filter(item => item.baseName === name);
			expect(forms.length).toBe(1);
			expect(forms[0].name).toBe(name);
			component.updateQuery(name);
			expect(component.selection()).toBe(forms[0].id);
		}
		expect(component.newGamePool.some(item => item.slug.endsWith('-starter'))).toBeFalse();
		component.updateQuery('オドリドリ');
		expect(component.formOptions().length).toBe(4);
		fixture.destroy();
	});
	it('restores a pre-policy round, all its forms and prior guesses, and uses the current policy only on the next round', () => {
		localStorage.setItem('pokemon-bartle:pokemon', JSON.stringify({ version: 1, data: {
			answerId: 10046, guesses: [10317], limit: 6, status: 'playing', startedAt: 1, finishedAt: null
		} }));
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		expect(component.state().answer.slug).toBe('arceus-fire');
		expect(component.state().guesses[0].slug).toBe('pikachu-starter');
		component.updateQuery('アルセウス');
		expect(component.formOptions().length).toBe(18);
		component.chooseAnswer(10046);
		expect(component.state().status).toBe('won');
		fixture.destroy();
		const restored = TestBed.createComponent(PokemonGuessComponent);
		expect(restored.componentInstance.state().status).toBe('won');
		expect(restored.componentInstance.state().answer.slug).toBe('arceus-fire');
		restored.componentInstance.next(true);
		restored.componentInstance.updateQuery('アルセウス');
		expect(restored.componentInstance.answerOptions().map(option => option.name)).toEqual(['アルセウス']);
		restored.destroy();
	});
	it('surrenders without consuming a guess and restores the result and target', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		const answer = component.newGamePool.find(item => item.name === 'クスネ')!;
		component.state.set(startGame(answer, 6, 1));
		component.updateQuery('ポチエナ'); component.submit();
		component.surrender();
		fixture.detectChanges();
		expect(component.state().status).toBe('surrendered');
		expect(component.state().guesses.length).toBe(1);
		expect(component.getShareText()).toContain('Give up... 1/6　クスネ');
		expect(fixture.nativeElement.querySelector('.pokemon-result strong').textContent).toBe('クスネ');
		fixture.destroy();
		const restored = TestBed.createComponent(PokemonGuessComponent);
		expect(restored.componentInstance.state().status).toBe('surrendered');
		expect(restored.componentInstance.state().answer.id).toBe(answer.id);
		expect(restored.componentInstance.state().guesses.length).toBe(1);
		restored.destroy();
	});
	it('preserves the current round when settings are cancelled and resets only on apply', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		const answer = component.pool.find(item => item.name === 'クスネ')!;
		const guess = component.pool.find(item => item.name === 'ポチエナ')!;
		component.state.set(startGame(answer, 10, Date.now()));
		component.limit.set(10);
		component.updateQuery(guess.name); component.submit();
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
		component.updateQuery(guess.name); component.submit();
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
		expect(fixture.nativeElement.querySelectorAll('.quiz-hints pb-effectiveness-row').length).toBe(5);
		expect(fixture.nativeElement.querySelectorAll('.quiz-hints .no-type').length).toBeGreaterThan(0);
		expect(fixture.nativeElement.querySelectorAll('.empty-slot:first-child td').length).toBe(36);
		expect(fixture.nativeElement.querySelector('.game-meta')).toBeNull();
		const guess = component.pool.find(item => item.name === 'ポチエナ')!;
		component.updateQuery(guess.name); component.submit();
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
		component.updateQuery('こだっく');
		expect(component.selection()).not.toBeNull();
		expect(component.answerOptions().map(item => item.name)).toEqual(['コダック']);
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

	it('offers only forms after a species is known and accepts omitted punctuation or suffixes', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		component.state.set(startGame(component.pool.find(item => item.name === 'クスネ')!, 6, Date.now()));
		component.updateQuery('おどり');
		expect(component.formOptions()).toEqual([]);
		component.updateQuery('おどりどり');
		expect(component.selection()).toBeNull();
		expect(component.formOptions().map(item => item.name)).toEqual(['めらめら', 'ぱちぱち', 'ふらふら', 'まいまい']);
		const pom = component.pool.find(item => item.slug === 'oricorio-pom-pom')!;
		component.updateQuery('おどりどりぱちぱち');
		expect(component.selection()).toBe(pom.id);
		component.updateQuery('オドリドリ（ぱちぱち）');
		expect(component.selection()).toBe(pom.id);
		component.updateQuery('おどりどり');
		component.chooseAnswer(pom.id);
		expect(component.state().guesses[0].id).toBe(pom.id);
		expect(component.query()).toBe('');
		component.updateQuery('ライチュウ');
		expect(component.formOptions().map(item => item.name)).toEqual(['通常', 'アローラ']);
		expect(component.selection()).toBe(26);
		component.submit();
		expect(component.state().guesses[1].id).toBe(26);
		component.updateQuery('らいちゅう');
		expect(component.selection()).toBeNull();
		expect(component.formOptions().map(item => item.name)).toEqual(['アローラ']);
		component.chooseAnswer(component.formOptions()[0].id);
		expect(component.state().guesses[2].name).toBe('ライチュウ（アローラのすがた）');
		component.updateQuery('こだっく');
		const duck = component.answerOptions()[0];
		component.chooseAnswer(duck.id);
		expect(component.state().guesses[3].id).toBe(duck.id);
		expect(component.query()).toBe('');
		fixture.destroy();
	});

	it('shares the answer with the result and five symbols per attempt', async () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		const target = component.pool.find(item => item.name === 'クスネ')!;
		const first = component.pool.find(item => item.name === 'ポチエナ')!;
		const state = submitGuess(submitGuess(startGame(target, 6, 0), first, 1), target, 2);
		component.state.set(state);
		const lines = component.getShareText().split('\n');
		expect(lines[0]).toBe('Pokémon Bartle / PokéGuess');
		expect(lines[1]).toBe('Win! 2/6　クスネ');
		expect(Array.from(lines[2]).length).toBe(5);
		expect(lines[3]).toBe('🟩🟩🟩🟩🟩');
		expect(lines[4]).toBe('https://pokemon-bartle.vercel.app/pokemon-guess');
		const copy = spyOn(TestBed.inject(ClipboardService), 'copy').and.resolveTo(true);
		await component.shareResult();
		expect(copy).toHaveBeenCalledWith(component.getShareText());
		expect(component.toastType()).toBe('success');
		fixture.destroy();
	});

	it('opens the shared reference chart at either difficulty without changing the current answer', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		const target = component.pool.find(item => item.name === 'クスネ')!;
		const guess = component.pool.find(item => item.name === 'ポチエナ')!;
		for (const limit of [6, 10] as const) {
			component.limit.set(limit);
			const state = submitGuess(startGame(target, limit, 1), guess, 2);
			component.state.set(state);
			component.updateQuery('ピカチュウ');
			fixture.detectChanges();
			const headerButton = fixture.nativeElement.querySelector('pb-icon-button[aria-label="相性表"]') as HTMLElement;
			headerButton.click();
			fixture.detectChanges();
			expect(component.referenceOpen()).toBeTrue();
			const chart = fixture.nativeElement.querySelector('pb-type-chart') as HTMLElement;
			expect(chart.querySelectorAll('tbody td').length).toBe(324);
			const viewport = chart.querySelector('.chart-scroll') as HTMLElement;
			viewport.dispatchEvent(new KeyboardEvent('keydown', { key: '+' }));
			fixture.detectChanges();
			expect(viewport.classList.contains('zoomed')).toBeTrue();
			component.referenceOpen.set(false);
			fixture.detectChanges();
			expect(viewport.classList.contains('zoomed')).toBeFalse();
			expect(component.state()).toBe(state);
			expect(component.query()).toBe('ピカチュウ');
		}
		fixture.destroy();
	});

	it('illustrates three answers against one real Flygon target', () => {
		const fixture = TestBed.createComponent(PokemonGuessComponent);
		const component = fixture.componentInstance;
		const examples = component.helpExamples;
		expect(component.helpAnswer?.slug).toBe('flygon');
		expect(component.helpGroups?.[4]).toContain('ice');
		expect(examples.map(example => example.guess.slug)).toEqual(['garchomp', 'trapinch', 'noivern']);
		expect(examples.every(example => example.answer.slug === 'flygon')).toBeTrue();
		expect(examples[0].result.types).toEqual(['yellow', 'yellow']);
		expect(examples[0].result.generation.colour).toBe('yellow');
		expect(examples[1].result.types).toEqual(['green', 'gray']);
		expect(examples[1].result.stage.colour).toBe('gray');
		expect(examples[2].result.types).toEqual(['gray', 'green']);
		expect(examples[2].result.bst.colour).toBe('yellow');
		fixture.destroy();
	});
});
