export enum ChakraType {
  WIND = 'Wind',
  FIRE = 'Fire',
  WATER = 'Water',
  EARTH = 'Earth',
  LIGHTNING = 'Lightning',
  TAIJUTSU = 'Taijutsu',
}

export interface HeroStats {
  hp: number;
  maxHp: number;
  damage: number;
  defense: number;
  exp: number;
  level: number;
  cakra: string;
  element: number; // 0: Fire, 1: Water, 2: Earth, 3: Leaf
  rarity: number;  // 0-3
  stamina: number;
  maxStamina: number;
  lastUpdate: number;
}

export interface Hero {
  id: string;
  type: string;
  name: string;
  imageUrl: string;
  stats: HeroStats;
  owner: string;
  createdAt: number;
}

export interface BattleResult {
  heroId: string;
  heroName: string;
  monsterLevel: number;
  won: boolean;
  xpGained: number;
  coinsGained: number;
  hpRemaining: number;
  battleLog: string[];
}

export interface WalletState {
  address: string;
  balance: number;
}