import { Component, computed, inject, OnInit, OnDestroy, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LayoutComponent } from '../../core/components/layout/layout.component';
import { GameHeaderComponent } from '../../core/components/game-header/game-header.component';
import { DifficultySettingsComponent } from '../../core/components/difficulty-settings/difficulty-settings.component';
import { NewProblemComponent } from '../../core/components/new-problem/new-problem.component';
import { CardComponent } from '../../core/components/card/card.component';
import { ChipComponent } from '../../core/components/chip/chip.component';
import { ModalComponent } from '../../core/components/modal/modal.component';
import { ResultModalComponent } from '../../core/components/result-modal/result-modal.component';
import { ButtonComponent } from '../../core/components/button/button.component';
import { ToastComponent } from '../../core/components/toast/toast.component';

import { GameEngineService, PokemonType, ALL_TYPES } from '../../core/services/game-engine.service';
import { TYPE_CHART } from '../../core/services/game-engine.service';
import { AudioService } from '../../core/services/audio.service';
import { IconComponent } from "../../core/components/icon/icon.component";
import { TabsComponent } from '../../core/components/tabs/tabs.component';
import { ChartZoomDirective } from './chart-zoom.directive';
import { ClipboardService } from '../../core/services/clipboard.service';
import { GameStorageService } from '../../core/services/game-storage.service';
import { GAME_BRAND, GAME_NAMES, GAME_ROUTES, GAME_SHARE_ORIGIN } from '../../core/game-brand';
import { GameCreditsComponent } from '../../core/components/game-credits/game-credits.component';
import { CalloutComponent } from '../../core/components/callout/callout.component';

const MASTER_TURNS = 6;
const NORMAL_TURNS = 10;
const HISTORY_ROWS_PER_COLUMN = 5;
const TOAST_DURATION_MS = 3000;
const MAX_TYPES = 2;

@Component({
  selector: 'pb-game',
  standalone: true,
  imports: [
    CommonModule,
    LayoutComponent,
    GameHeaderComponent,
    DifficultySettingsComponent,
    NewProblemComponent,
    CardComponent,
    ChipComponent,
    ModalComponent,
    ResultModalComponent,
    ButtonComponent,
    ToastComponent,
    IconComponent,
    TabsComponent,
    ChartZoomDirective,
    GameCreditsComponent,
    CalloutComponent,

  ],
  templateUrl: './game.component.html',
  styleUrls: ['./game.component.scss', './game-navigation.component.scss']
})
export class GameComponent implements OnInit, OnDestroy {
  private gameEngine = inject(GameEngineService);
  private readonly clipboard = inject(ClipboardService);
  private readonly storage = inject(GameStorageService);
  audioService = inject(AudioService);
  ngOnDestroy(): void { this.audioService.stopWinSound(); }
  private cdr = inject(ChangeDetectorRef);

  // Game Settings & State
  difficulty = signal<'magikarp' | 'pichu' | 'arcanine' | 'garchomp'>('arcanine');
  tempDifficulty = signal<'magikarp' | 'pichu' | 'arcanine' | 'garchomp'>('arcanine'); // For Modal state
  readonly difficultyOptions = [
    { id: 'magikarp', title: 'コイキング級', description: 'Single Type only. 10 Turns. Great for beginners.' },
    { id: 'pichu', title: 'ピチュー級', description: 'Shows exact multipliers (x4, x2). Best for learning.' },
    { id: 'arcanine', title: 'ウインディ級', description: 'Standard rules. Hides multipliers. 10 Turns.' },
    { id: 'garchomp', title: 'ガブリアス級', description: 'Hardcore. 6 Turns. One-Shot Answer only.' }
  ] as const;
  selectDifficulty(value: string): void {
    const option = this.difficultyOptions.find(item => item.id === value);
    if (option) this.tempDifficulty.set(option.id);
  }
  mode = signal<'attack' | 'solve'>('attack');

  // Difficulty display labels and icons
  difficultyLabels: Record<'magikarp' | 'pichu' | 'arcanine' | 'garchomp', string> = {
    magikarp: 'コイキング級',
    pichu: 'ピチュー級',
    arcanine: 'ウインディ級',
    garchomp: 'ガブリアス級'
  };

  difficultyEmojis: Record<'magikarp' | 'pichu' | 'arcanine' | 'garchomp', string> = {
    magikarp: '🐟',
    pichu: '⚡',
    arcanine: '🔥',
    garchomp: '🐉'
  };

  // Turn State
  currentTurn = signal(1);
  maxTurns = computed(() => this.difficulty() === 'garchomp' ? MASTER_TURNS : NORMAL_TURNS);
  isGameOver = signal(false);
  gameResult = signal<'win' | 'lose' | null>(null);

  // Secret Target
  target: PokemonType[] = [];

  selectedType1 = signal<PokemonType | null>(null);
  selectedType2 = signal<PokemonType | null>(null);

  // Staging Preview Outcome
  stagingOutcome = signal<'critical' | 'effective' | 'neutral' | 'resisted' | 'immune' | 'perfect' | 'partial' | 'none' | null>(null);
  stagingMultiplier = signal<number | null>(null); // For easy mode


  // Computed staging background color
  stagingBackgroundColor = computed(() => {
    const outcome = this.stagingOutcome();
    if (!outcome) return null;

    // Map outcomes to color tokens (using semantic tokens)
    if (outcome === 'perfect' || outcome === 'critical' || outcome === 'effective') {
      return 'var(--pb-result-win-bg)';
    } else if (outcome === 'partial' || outcome === 'neutral') {
      return 'var(--pb-result-lose-bg)';
    } else {
      return 'var(--pb-background-subtle)';
    }
  });

  // UI State
  isHelpOpen = signal(false);
  isSettingsOpen = signal(false);
  referenceOpen = signal(false);
  activeHistoryTab = signal<'history' | 'type-chart'>('history');
  canUseTypeChart = computed(() => this.difficulty() === 'magikarp' || this.difficulty() === 'pichu');
  toastMessage = signal<string | null>(null);

  // Type Chart highlight state (for row/column highlight on hover/tap)
  highlightedRow = signal<string | null>(null);
  highlightedCol = signal<string | null>(null);
  toastType = signal<'success' | 'error' | 'info'>('success');

  // Data
  types: PokemonType[] = ALL_TYPES;

  typeLabels: Record<PokemonType, string> = {
    normal: 'ノーマル', fire: 'ほのお', water: 'みず', electric: 'でんき', grass: 'くさ', ice: 'こおり',
    fighting: 'かくとう', poison: 'どく', ground: 'じめん', flying: 'ひこう', psychic: 'エスパー', bug: 'むし',
    rock: 'いわ', ghost: 'ゴースト', dragon: 'ドラゴン', dark: 'あく', steel: 'はがね', fairy: 'フェアリー'
  };

  // Short labels for type chart (1-2 chars)
  typeShortLabels: Record<PokemonType, string> = {
    normal: 'ノ', fire: '炎', water: '水', electric: '電', grass: '草', ice: '氷',
    fighting: '闘', poison: '毒', ground: '地', flying: '飛', psychic: '超', bug: '虫',
    rock: '岩', ghost: '霊', dragon: '竜', dark: '悪', steel: '鋼', fairy: '妖'
  };

  history: ({ mode: string, type: string, outcome: string, multiplier?: number } | null)[] = [];

  memoData = {
    critical: [] as PokemonType[],
    effective: [] as PokemonType[],
    neutral: [] as PokemonType[],
    resisted: [] as PokemonType[],
    immune: [] as PokemonType[]
  };

  chipStates: Record<string, 'none' | 'cross' | 'circle' | 'double-circle'> = {};
  hasMemo(): boolean { return this.types.some(type => this.chipStates[type] !== 'none'); }
  getMemoLabel(type: PokemonType): string {
    const stateLabels = { none: '未記入', circle: '丸', 'double-circle': '二重丸', cross: 'バツ' };
    return this.typeLabels[type] + '、' + stateLabels[this.chipStates[type] ?? 'none'];
  }

  ngOnInit() {
    this.initializeChipStates();
    if (!this.storage.read('type', value => this.restore(value) ? true : null)) this.startGame();
  }

  private save(): void {
    this.storage.write('type', { difficulty: this.difficulty(), target: this.target, history: this.history.filter(item => item !== null), chipStates: this.chipStates, result: this.gameResult() });
  }

  private restore(value: unknown): boolean {
    if (!value || typeof value !== 'object') return false;
    const data = value as Record<string, unknown>;
    const difficulty = this.difficultyOptions.find(option => option.id === data['difficulty'])?.id;
    const target = data['target'];
    const history = data['history'];
    const memo = data['chipStates'];
    if (!difficulty || !Array.isArray(target) || target.length < 1 || target.length > (difficulty === 'magikarp' ? 1 : MAX_TYPES) || new Set(target).size !== target.length || !target.every(type => this.types.includes(type))) return false;
    const maximum = difficulty === 'garchomp' ? MASTER_TURNS : NORMAL_TURNS;
    if (!Array.isArray(history) || history.length > maximum || !memo || typeof memo !== 'object') return false;
    const memoStates = memo as Record<string, unknown>;
    if (!this.types.every(type => ['none', 'cross', 'circle', 'double-circle'].includes(memoStates[type] as string))) return false;
    let result: 'win' | 'lose' | null = null;
    const restored: NonNullable<(typeof this.history)[number]>[] = [];
    for (const entry of history) {
      if (!entry || typeof entry !== 'object' || result) return false;
      const item = entry as Record<string, unknown>;
      if ((item['mode'] !== 'attack' && item['mode'] !== 'solve') || typeof item['type'] !== 'string') return false;
      const types = item['type'].split('/') as PokemonType[];
      if (!types.length || types.length > (item['mode'] === 'attack' ? 1 : MAX_TYPES) || new Set(types).size !== types.length || !types.every(type => this.types.includes(type))) return false;
      if (item['mode'] === 'attack') {
        const multiplier = this.gameEngine.calculateEffectiveness(types[0], target);
        if (item['multiplier'] !== multiplier || item['outcome'] !== this.gameEngine.getEffectivenessLabel(multiplier)) return false;
        restored.push({ mode: 'attack', type: item['type'], outcome: item['outcome'] as string, multiplier });
      } else {
        const outcome = this.gameEngine.checkSolution(types, target);
        if (item['outcome'] !== outcome) return false;
        restored.push({ mode: 'solve', type: item['type'], outcome });
        if (outcome === '🟩') result = 'win';
        else if (difficulty === 'garchomp') result = 'lose';
      }
    }
    if (!result && restored.length === maximum) result = 'lose';
    if (data['result'] !== result) return false;
    this.difficulty.set(difficulty);
    this.target = target;
    this.history = [...restored, ...Array(maximum - restored.length).fill(null)];
    this.currentTurn.set(result ? restored.length : restored.length + 1);
    this.isGameOver.set(result !== null);
    this.gameResult.set(result);
    this.chipStates = Object.fromEntries(this.types.map(type => [type, memoStates[type]])) as typeof this.chipStates;
    for (const item of restored) if (item.mode === 'attack') this.updateMemo(item.type as PokemonType, item.outcome);
    return true;
  }

  initializeChipStates() {
    this.chipStates = this.types.reduce((acc, t) => {
      acc[t] = 'none';
      return acc;
    }, {} as Record<string, 'none' | 'cross' | 'circle' | 'double-circle'>);
  }



  startGame(excludeCurrent = false) {
    // Stop win sound when starting a new game
    this.audioService.stopWinSound();

    this.target = this.gameEngine.generateTarget(this.difficulty() === 'magikarp', excludeCurrent ? this.target : []);
    this.history = Array(this.maxTurns()).fill(null); // Reset history based on max turns
    this.currentTurn.set(1);
    this.isGameOver.set(false);
    this.gameResult.set(null);
    this.selectedType1.set(null);
    this.selectedType2.set(null);
    this.mode.set('attack');

    // Reset Memo
    this.memoData = {
      critical: [], effective: [], neutral: [], resisted: [], immune: []
    };
    this.initializeChipStates();

    console.log('Game Started. Target:', this.target); // Debug
    this.save();
  }

  // Settings Logic
  toggleSettings() {
    if (!this.isSettingsOpen()) {
      // Open: Sync temp with current
      this.tempDifficulty.set(this.difficulty());
      this.isSettingsOpen.set(true);
    } else {
      this.cancelSettings();
    }
  }

  cancelSettings() {
    this.isSettingsOpen.set(false);
  }

  applySettings() {
    if (this.difficulty() === this.tempDifficulty()) { this.isSettingsOpen.set(false); return; }
    this.difficulty.set(this.tempDifficulty());
    this.activeHistoryTab.set('history');
    this.onCellLeave();
    this.startGame(); // Restart on difficulty change
    this.isSettingsOpen.set(false);
  }


  // Actions
  selectType(type: PokemonType) {
    if (this.isGameOver()) return;


    if (this.mode() === 'attack') {
      if (this.selectedType1() === type) {
        this.selectedType1.set(null);
      } else {
        this.selectedType1.set(type);
      }
      this.selectedType2.set(null);
    } else {
      if (this.selectedType1() === type) {
        this.selectedType1.set(null);
      } else if (this.selectedType2() === type) {
        this.selectedType2.set(null);
      } else if (!this.selectedType1()) {
        this.selectedType1.set(type);
      } else if (!this.selectedType2()) {
        this.selectedType2.set(type);
      } else {
        // Both slots are filled, shift: type1 -> null, type2 -> type1, new -> type2
        this.selectedType1.set(this.selectedType2());
        this.selectedType2.set(type);
      }
    }
  }

  setMode(m: 'attack' | 'solve') {
    if (this.isGameOver()) return;

    this.mode.set(m);
    // Clear second type when switching to attack mode
    if (m === 'attack' && this.selectedType2()) {
      this.selectedType2.set(null);
    }
  }

  toggleChipState(type: PokemonType) {
    const current = this.chipStates[type];
    const sequence: Record<string, 'none' | 'cross' | 'circle' | 'double-circle'> = {
      'none': 'circle',
      'circle': 'double-circle',
      'double-circle': 'cross',
      'cross': 'none'
    };
    // Immutable update to trigger change detection
    this.chipStates = {
      ...this.chipStates,
      [type]: sequence[current] || 'circle'
    };
    this.save();
  }

  updateStagingPreview() {
    const type1 = this.selectedType1();
    const type2 = this.selectedType2();

    // Clear if nothing selected
    if (!type1) {
      this.stagingOutcome.set(null);
      return;
    }

    if (this.mode() === 'solve') {
      // Solve mode - check solution match
      const guess: PokemonType[] = type2 ? [type1, type2] : [type1];
      const result = this.gameEngine.checkSolution(guess, this.target);

      // Map emoji to outcome type for solve mode
      if (result === '🟩') {
        this.stagingOutcome.set('perfect'); // Perfect match - green square
      } else if (result === '🟨') {
        this.stagingOutcome.set('partial'); // Partial match - yellow square
      } else {
        this.stagingOutcome.set('none'); // No match - black square (⬛)
      }
      this.stagingMultiplier.set(null); // No multiplier in solve mode
    } else {
      // Attack mode - check effectiveness
      const multiplier = this.gameEngine.calculateEffectiveness(type1, this.target);
      const label = this.gameEngine.getEffectivenessLabel(multiplier);
      this.stagingOutcome.set(label);
      this.stagingMultiplier.set(multiplier); // Store multiplier for easy mode
    }
  }

  submitAction() {
    if (this.isGameOver()) return;

    const type1 = this.selectedType1();
    const type2 = this.selectedType2();

    // Check validity
    if (!type1) return; // Both modes require at least type1

    // Find current empty slot (should correspond to currentTurn - 1)
    const index = this.currentTurn() - 1;
    if (index >= this.history.length) return; // Should not happen

    let typeLabel: string = type1!; // Store raw key
    let outcome = '';
    let multiplier: number | undefined = undefined;

    // Process Logic
    if (this.mode() === 'solve') {
      const guess: PokemonType[] = type2 ? [type1!, type2] : [type1!];

      // Construct label
      typeLabel = type2 ? `${type1}/${type2}` : `${type1}`;

      const result = this.gameEngine.checkSolution(guess, this.target);
      outcome = result;

      // Win Condition
      if (result === '🟩') {
        this.isGameOver.set(true);
        this.gameResult.set('win');
        // Play win sound
        this.audioService.playWinSound();
      } else if (this.difficulty() === 'garchomp') {
        // Garchomp Mode: One-Shot Answer Rule
        this.isGameOver.set(true);
        this.gameResult.set('lose');
      }

    } else {
      multiplier = this.gameEngine.calculateEffectiveness(type1!, this.target);
      const label = this.gameEngine.getEffectivenessLabel(multiplier);

      outcome = label; // critical, effective, etc.

      // Auto-Memo
      this.updateMemo(type1!, label);
    }

    // Update History
    const newHistory = [...this.history];
    newHistory[index] = {
      mode: this.mode(),
      type: typeLabel,
      outcome: outcome,
      multiplier: multiplier
    };
    this.history = newHistory;

    // Turn Handling
    if (!this.isGameOver()) {
      const nextTurn = this.currentTurn() + 1;
      if (nextTurn > this.maxTurns()) {
        this.isGameOver.set(true);
        this.gameResult.set('lose');
      } else {
        this.currentTurn.set(nextTurn);
      }
    }

    // Clear selections immediately after submission
    this.selectedType1.set(null);
    this.selectedType2.set(null);
    this.stagingOutcome.set(null);
    this.stagingMultiplier.set(null);
    this.save();
  }

  updateMemo(type: PokemonType, outcome: string) {
    // 1. Remove from all lists first (Deduplication / State Update)
    // We treat 'immune', 'resisted', 'neutral', 'effective', 'critical' as the keys
    const keys: (keyof typeof this.memoData)[] = ['immune', 'resisted', 'neutral', 'effective', 'critical'];

    const newData = { ...this.memoData };

    keys.forEach(k => {
      newData[k] = newData[k].filter(t => t !== type);
    });

    // 2. Add to the new list if it matches a category
    if (outcome in newData) {
      const key = outcome as keyof typeof this.memoData;
      newData[key] = [...newData[key], type];
    }

    // 3. Assign back to trigger CD if object ref checks are used in template
    this.memoData = newData;
  }

  toggleHelp() {
    this.isHelpOpen.update(v => !v);
  }

  onHistoryTabChange(tabId: string) {
    this.activeHistoryTab.set(tabId === 'type-chart' && this.canUseTypeChart() ? 'type-chart' : 'history');
  }

  getHistoryTabs() {
    return [
      { id: 'history', label: 'History', disabled: false },
      { id: 'type-chart', label: '相性表', disabled: false }
    ];
  }

  getTypeEffectiveness(attackType: PokemonType, defenseType: PokemonType): number {
    return TYPE_CHART[attackType][defenseType];
  }

  // Type Chart cell hover/tap handlers
  onCellEnter(row: string, col: string) {
    this.highlightedRow.set(row);
    this.highlightedCol.set(col);
  }

  onCellLeave() {
    this.highlightedRow.set(null);
    this.highlightedCol.set(null);
  }

  onCellTap(row: string, col: string) {
    // Toggle highlight on tap (for mobile)
    if (this.highlightedRow() === row && this.highlightedCol() === col) {
      this.highlightedRow.set(null);
      this.highlightedCol.set(null);
    } else {
      this.highlightedRow.set(row);
      this.highlightedCol.set(col);
    }
  }

  // Template Helpers
  getTypeLabel(key: string): string {
    return this.typeLabels[key as PokemonType] || key;
  }

  getSplitTypes(compositeKey: string): string[] {
    return compositeKey.split('/');
  }

  async shareResult() {
    const result = this.gameResult();
    const turnCount = this.history.filter(h => h !== null).length;

    let statusLine = '';
    if (result === 'win') {
      statusLine = `Win! ${turnCount}/${this.maxTurns()}`;
    } else {
      statusLine = `Lose... X/${this.maxTurns()}`;
    }

    const title = GAME_BRAND + ' / ' + GAME_NAMES.type;

    const rows = [];
    // We always have 5 rows visually (grid-rows-5)
    for (let i = 0; i < HISTORY_ROWS_PER_COLUMN; i++) {
      const left = this.history[i];
      const right = this.history[i + HISTORY_ROWS_PER_COLUMN];

      if (!left) break; // Optimization

      let line = this.formatMove(left);
      if (right) {
        line += ` | ${this.formatMove(right)}`;
      }
      rows.push(line);
    }

    const rowsStr = rows.join('\n');
    const url = '\n' + GAME_SHARE_ORIGIN + GAME_ROUTES.type;
    const shareText = `${title}\n${statusLine}\n${rowsStr}${url}`;

    const copied = await this.clipboard.copy(shareText);
    this.showToast(copied ? '🎉 コピーしました！' : 'コピーに失敗しました', copied ? 'success' : 'error');
  }

  // Format move helper - moved to method for scope access
  formatMove(h: { mode: string, type: string, outcome: string } | null): string {
    if (!h) return '';
    const modeIcon = h.mode === 'attack' ? '⚔' : '❓';
    const types = h.type.split('/').map(t => this.getTypeShortLabel(t as PokemonType));
    const typeDisplay = types.length === 1 ? types[0] + '　' : types.join('');

    let outcomeDisplay = h.outcome;
    if (h.outcome === 'critical' || h.outcome === 'effective') outcomeDisplay = '⭕';
    else if (h.outcome === 'neutral') outcomeDisplay = '⚪';
    else if (h.outcome === 'resisted') outcomeDisplay = '🔺';
    else if (h.outcome === 'immune') outcomeDisplay = '✖';
    // Solve mode icons are already emoji in outcome

    return `${modeIcon}${typeDisplay}▶${outcomeDisplay}`;
  }

  showToast(message: string, type: 'success' | 'error' | 'info' = 'success') {
    this.toastMessage.set(message);
    this.toastType.set(type);
    this.cdr.detectChanges(); // Trigger change detection immediately
    setTimeout(() => {
      this.toastMessage.set(null);
      this.cdr.detectChanges();
    }, TOAST_DURATION_MS);
  }

  getTypeShortLabel(type: PokemonType): string {
    // Map full names to single Kanji for sharing compactness
    const map: Record<string, string> = {
      normal: '普', fire: '炎', water: '水', electric: '電', grass: '草', ice: '氷',
      fighting: '闘', poison: '毒', ground: '地', flying: '飛', psychic: '超', bug: '虫',
      rock: '岩', ghost: '霊', dragon: '竜', dark: '悪', steel: '鋼', fairy: '妖'
    };
    return map[type] || type.substring(0, 1).toUpperCase();
  }
}
