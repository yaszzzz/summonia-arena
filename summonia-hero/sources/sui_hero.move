module sui_hero::hero {
    use std::string::String;
    use sui::package;
    use sui::event;
    use sui::display;
    use sui::clock::{Self, Clock};
    use sui::object::{Self, ID, UID};
    use sui::coin::{Self, TreasuryCap};
    use mulyono_adventure::mulyono_coin::MULYONO_COIN;

    // Error codes
    const ENotEnoughStamina: u64 = 1;
    const EInvalidElement: u64 = 2;

    /// HERO: One-Time-Witness (OTW) untuk mengklaim Publisher object
    public struct HERO has drop {}

    /// AdminCap: Capability for administrative actions
    public struct AdminCap has key, store {
        id: UID,
    }

    /// Hero: Struct utama dengan tambahan RPG stats
    public struct Hero has key, store {
        id: UID,
        name: String,
        // Statistik Pertarungan Base
        hp: u64,
        max_hp: u64,
        damage: u64,
        defense: u64,
        // Progress Karakter
        exp: u64,
        level: u64,
        // RPG Attributes
        cakra: String,      // Visual label
        element: u8,        // 0: Fire, 1: Water, 2: Earth, 3: Leaf
        rarity: u8,         // 0: Common, 1: Rare, 2: Epic, 3: Legendary
        // Stamina System
        stamina: u64,
        max_stamina: u64,
        last_update: u64,   // Timestamp of last stamina update
        // Visual
        image_url: String,
    }

    /// BattleResult: Event yang dipancarkan setelah pertarungan selesai
    public struct BattleResult has copy, drop {
        hero_id: ID,
        hero_name: String,
        monster_level: u64,
        won: bool,
        xp_gained: u64,
        coins_gained: u64,
        hp_remaining: u64,
        battle_log: vector<String>
    }

    /// Fungsi init: Dijalankan sekali saat contract di-deploy
    fun init(otw: HERO, ctx: &mut TxContext) {
        let keys = vector[
            b"name".to_string(),
            b"hp".to_string(),
            b"max_hp".to_string(),
            b"damage".to_string(),
            b"defense".to_string(),
            b"exp".to_string(),
            b"level".to_string(),
            b"cakra".to_string(),
            b"element".to_string(),
            b"rarity".to_string(),
            b"stamina".to_string(),
            b"image_url".to_string()
        ];

        let values = vector[
            b"{name}".to_string(),
            b"{hp}".to_string(),
            b"{max_hp}".to_string(),
            b"{damage}".to_string(),
            b"{defense}".to_string(),
            b"{exp}".to_string(),
            b"{level}".to_string(),
            b"{cakra}".to_string(),
            b"{element}".to_string(),
            b"{rarity}".to_string(),
            b"{stamina}".to_string(),
            b"{image_url}".to_string()
        ];

        let publisher = package::claim(otw, ctx);
        let mut display = display::new_with_fields<Hero>(&publisher, keys, values, ctx);
        display::update_version(&mut display);

        // Admin Capability
        let admin_cap = AdminCap { id: object::new(ctx) };

        transfer::public_transfer(publisher, ctx.sender());
        transfer::public_transfer(display, ctx.sender());
        transfer::public_transfer(admin_cap, ctx.sender());
    }

    /// mint_hero: Sekarang menyertakan elemen dan rarity (random pseudo-logic or param)
    public entry fun mint_hero(
        name: String, 
        cakra: String, 
        element: u8,
        rarity: u8,
        image_url: String, 
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        assert!(element <= 3, EInvalidElement);
        
        // Multiplier based on rarity (simplified: affects starting stats)
        let stat_mult = match (rarity) {
            1 => 120, // Rare 1.2x
            2 => 150, // Epic 1.5x
            3 => 200, // Legendary 2.0x
            _ => 100, // Common 1.0x
        };

        let hero = Hero {
            id: object::new(ctx),
            name,
            hp: (100 * stat_mult) / 100,
            max_hp: (100 * stat_mult) / 100,
            damage: (10 * stat_mult) / 100,
            defense: (5 * stat_mult) / 100,
            exp: 0,
            level: 1,
            cakra,
            element,
            rarity,
            stamina: 100,
            max_stamina: 100,
            last_update: clock::timestamp_ms(clock),
            image_url,
        };
        
        transfer::public_transfer(hero, tx_context::sender(ctx));
    }

    /// update_stamina: Helper to refresh stamina based on time
    fun update_stamina(hero: &mut Hero, clock: &Clock) {
        let now = clock::timestamp_ms(clock);
        let elapsed_ms = now - hero.last_update;
        
        // 1 stamina per 6 mins (360,000 ms)
        let recovered = elapsed_ms / 360000;
        
        if (recovered > 0) {
            hero.stamina = if (hero.stamina + recovered > hero.max_stamina) {
                hero.max_stamina
            } else {
                hero.stamina + recovered
            };
            hero.last_update = now;
        };
    }

    /// battle: Enhanced PvE logic with stamina, elements, and coin rewards
    public entry fun battle(
        hero: &mut Hero, 
        monster_level: u64, 
        monster_element: u8,
        treasury_cap: &mut TreasuryCap<MULYONO_COIN>,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        update_stamina(hero, clock);
        assert!(hero.stamina >= 20, ENotEnoughStamina);
        assert!(hero.hp > 0, 0); 
        
        hero.stamina = hero.stamina - 20;

        // Monster Stats
        let mut monster_hp = 50 + (monster_level * 30);
        let monster_damage = 5 + (monster_level * 5);
        
        // Elemental Multipliers
        // element: 0: Fire, 1: Water, 2: Earth, 3: Leaf
        // Table: Fire > Leaf > Earth > Water > Fire
        let hero_mult = get_element_advantage(hero.element, monster_element);
        let monster_mult = get_element_advantage(monster_element, hero.element);

        let mut battle_log = vector::empty<String>();
        battle_log.push_back(b"Battle Start!".to_string());

        while (hero.hp > 0 && monster_hp > 0) {
            // Hero attacks
            battle_log.push_back(b"Hero attacks!".to_string());
            let h_dmg = (hero.damage * hero_mult) / 100;
            if (monster_hp > h_dmg) {
                monster_hp = monster_hp - h_dmg;
            } else {
                monster_hp = 0;
            };
            
            // Monster attacks
            if (monster_hp > 0) {
                battle_log.push_back(b"Monster strikes back!".to_string());
                let m_dmg = (monster_damage * monster_mult) / 100;
                take_damage(hero, m_dmg);
            };
        };
        
        let won = monster_hp == 0;
        let mut xp_gained = 0;
        let mut coins_gained = 0;

        if (won) {
            xp_gained = 50 * monster_level;
            coins_gained = 10 * monster_level * 10000000; // 10 coins * level (with decimals)
            gain_exp(hero, xp_gained);
            
            // Mint reward coins
            coin::mint_and_transfer(treasury_cap, coins_gained, ctx.sender(), ctx);
            battle_log.push_back(b"Victory! Rewards collected.".to_string());
        } else {
            battle_log.push_back(b"Defeat... Better luck next time.".to_string());
        };
        
        event::emit(BattleResult {
            hero_id: object::uid_to_inner(&hero.id),
            hero_name: hero.name,
            monster_level,
            won,
            xp_gained,
            coins_gained,
            hp_remaining: hero.hp,
            battle_log
        });
    }

    fun get_element_advantage(attacker: u8, defender: u8): u64 {
        // Fire (0) > Leaf (3)
        // Leaf (3) > Earth (2)
        // Earth (2) > Water (1)
        // Water (1) > Fire (0)
        if (
            (attacker == 0 && defender == 3) ||
            (attacker == 3 && defender == 2) ||
            (attacker == 2 && defender == 1) ||
            (attacker == 1 && defender == 0)
        ) {
            150 // 1.5x damage
        } else if (
            (attacker == defender)
        ) {
            100 // 1.0x
        } else if (
            (attacker == 0 && defender == 1) ||
            (attacker == 1 && defender == 2) ||
            (attacker == 2 && defender == 3) ||
            (attacker == 3 && defender == 0)
        ) {
            75 // 0.75x (Weakness)
        } else {
            100
        }
    }

    /// gain_exp: Menambah poin pengalaman (XP) ke hero
    public entry fun gain_exp(hero: &mut Hero, amount: u64) {
        hero.exp = hero.exp + amount;
        let exp_needed = 100 * hero.level;
        if (hero.exp >= exp_needed) {
            level_up(hero);
        };
    }

    fun level_up(hero: &mut Hero) {
        hero.level = hero.level + 1;
        hero.exp = 0; 
        
        let bonus_mult = match (hero.rarity) {
            1 => 25, // Rare +25% per level
            2 => 30, // Epic +30%
            3 => 40, // Legendary +40%
            _ => 20, // Common +20%
        };

        hero.max_hp = hero.max_hp + bonus_mult;
        hero.hp = hero.max_hp; 
        hero.damage = hero.damage + (bonus_mult / 4);
        hero.defense = hero.defense + (bonus_mult / 6);
    }

    public entry fun heal_hero(hero: &mut Hero) {
        hero.hp = hero.max_hp;
    }

    public entry fun take_damage(hero: &mut Hero, damage_amount: u64) {
        let actual_damage = if (damage_amount > hero.defense) {
            damage_amount - hero.defense
        } else {
            1
        };
        
        if (hero.hp > actual_damage) {
            hero.hp = hero.hp - actual_damage;
        } else {
            hero.hp = 0; 
        };
    }

    /// refresh_stamina: Trigger manual calculation of stamina based on clock
    public entry fun refresh_stamina(hero: &mut Hero, clock: &Clock) {
        update_stamina(hero, clock);
    }

    /// restore_stamina: Fully restore stamina to max
    public entry fun restore_stamina(hero: &mut Hero, clock: &Clock) {
        hero.stamina = hero.max_stamina;
        hero.last_update = clock::timestamp_ms(clock);
    }

    /// evolve_hero: Mints a new hero with specific stats (Migration logic)
    /// This allows transforming an old object representation into the latest version.
    public entry fun evolve_hero(
        name: String,
        hp: u64,
        max_hp: u64,
        damage: u64,
        defense: u64,
        exp: u64,
        level: u64,
        cakra: String,
        element: u8,
        rarity: u8,
        image_url: String,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let hero = Hero {
            id: object::new(ctx),
            name,
            hp,
            max_hp,
            damage,
            defense,
            exp,
            level,
            cakra,
            element,
            rarity,
            stamina: 100,
            max_stamina: 100,
            last_update: clock::timestamp_ms(clock),
            image_url,
        };
        transfer::public_transfer(hero, tx_context::sender(ctx));
    }
}