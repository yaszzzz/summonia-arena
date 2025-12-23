# 🦸 Sui Hero RPG NFT - Complete Documentation

NFT collection untuk Hero dengan full RPG stats system.

---

## 📊 Hero Stats

| Stat | Type | Default | Description |
|------|------|---------|-------------|
| **name** | String | - | Nama hero |
| **hp** | u64 | 100 | Health points saat ini |
| **max_hp** | u64 | 100 | Maximum health points |
| **damage** | u64 | 10 | Damage per attack |
| **defense** | u64 | 5 | Defense value (mengurangi damage) |
| **exp** | u64 | 0 | Experience points |
| **level** | u64 | 1 | Level hero |
| **cakra** | String | - | Tipe chakra/element |
| **cooldown** | u64 | 0 | Cooldown turns untuk skills |
| **image_url** | String | - | URL gambar hero |

---

## 🎮 Functions

### Core Functions

#### `mint_hero(name, cakra, image_url, ctx)`
Mint Hero NFT baru dengan stats default.

**Example**:
```bash
sui client call \
  --package <PACKAGE_ID> \
  --module hero \
  --function mint_hero \
  --args "Sasuke Uchiha" "Fire" "https://example.com/sasuke.png" \
  --gas-budget 10000000
```

#### `gain_exp(hero, amount)`
Tambah experience. Auto level up jika exp >= (100 * level).

**Example**: Gain 150 exp
```bash
sui client call \
  --package <PACKAGE_ID> \
  --module hero \
  --function gain_exp \
  --args <HERO_OBJECT_ID> 150 \
  --gas-budget 10000000
```

#### `train_hero(hero)`
Legacy function - Gain 100 exp untuk testing.

---

### Combat Functions

#### `take_damage(hero, damage_amount)`
Hero menerima damage. Defense mengurangi damage (minimum 1).

**Formula**: `actual_damage = max(1, damage_amount - defense)`

**Example**: Take 25 damage
```bash
sui client call \
  --package <PACKAGE_ID> \
  --module hero \
  --function take_damage \
  --args <HERO_OBJECT_ID> 25 \
  --gas-budget 10000000
```

#### `heal_hero(hero, amount)`
Heal hero. Max sampai `max_hp`.

**Example**: Heal 50 HP
```bash
sui client call \
  --package <PACKAGE_ID> \
  --module hero \
  --function heal_hero \
  --args <HERO_OBJECT_ID> 50 \
  --gas-budget 10000000
```

---

### Cooldown Management

#### `set_cooldown(hero, turns)`
Set cooldown untuk skill usage.

#### `reset_cooldown(hero)`
Reset cooldown ke 0.

---

## 📈 Level Up System

### Requirements
- **EXP Needed**: `100 * current_level`
- Example: Level 1 → 2 requires 100 exp
- Example: Level 2 → 3 requires 200 exp

### Stat Gains Per Level
| Stat | Increase |
|------|----------|
| Level | +1 |
| Max HP | +20 |
| HP | Full heal |
| Damage | +5 |
| Defense | +3 |
| EXP | Reset to 0 |

**Example Progression**:
- Level 1: HP 100, Damage 10, Defense 5
- Level 2: HP 120, Damage 15, Defense 8
- Level 3: HP 140, Damage 20, Defense 11

---

## 🎯 Use Cases

1. **RPG Game**: Full combat system dengan leveling
2. **PvE Battles**: Hero vs monsters
3. **PvP Arena**: Hero vs Hero battles
4. **Quest System**: Gain exp dari completing quests
5. **Training Grounds**: Level up heroes
6. **Marketplace**: Trade heroes dengan berbagai stats

---

## 🚀 Quick Start

### Build
```bash
cd sui_hero
sui move build
```

### Deploy
```bash
sui client publish --gas-budget 100000000
```

### Mint Hero
```bash
sui client call \
  --package <PACKAGE_ID> \
  --module hero \
  --function mint_hero \
  --args "Your Hero Name" "Element Type" "Image URL" \
  --gas-budget 10000000
```

---

## 🔄 Game Loop Example

1. **Mint** hero dengan stats default
2. **Battle** → gain exp via `gain_exp()`
3. **Auto level up** ketika exp threshold tercapai
4. **Heal** after battle via `heal_hero()`
5. **Manage cooldowns** untuk strategic gameplay
6. **Repeat** untuk progression

---

## ⚙️ Technical Details

- **Module**: `sui_hero::hero`
- **Struct**: `Hero` (has key, store)
- **Total Stats**: 10 attributes
- **Functions**: 8 game mechanics
- **Display**: Auto-configured metadata

---

**Created**: 2025-12-21  
**License**: MIT
