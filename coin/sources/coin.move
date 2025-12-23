module mulyono_adventure::mulyono_coin {
    use sui::coin::{Self, TreasuryCap};
    use sui::url;

    /// MULYONO_COIN: One-Time-Witness (OTW) untuk inisialisasi koin
    public struct MULYONO_COIN has drop {}

    /// Fungsi init: Dipanggil sekali saat modul di-deploy
    fun init(otw: MULYONO_COIN, ctx: &mut TxContext) {
        // Membuat mata uang baru menggunakan library sui::coin
        let (treasury_cap, metadata) = coin::create_currency(
            otw,            // OTW sebagai bukti kepemilikan modul
            7,              // Coin decimals
            b"MLYN",        // Simbol koin
            b"Mulyono Adventure Coin", // Nama koin
            b"Mulyono Adventure Coin - Join the epic journey!", // Deskripsi
            // URL Gambar untuk logo koin
            option::some(url::new_unsafe_from_bytes(b"https://i.pinimg.com/564x/6e/0f/05/6e0f057d6d82cb6a1f1054c2b3504f92.jpg")), 
            ctx
        );

        // Freeze metadata (optional)
        transfer::public_freeze_object(metadata);
        
        // Transfer TreasuryCap to deployer for minting rights.
        transfer::public_transfer(treasury_cap, tx_context::sender(ctx));
    }

    /// Only TreasuryCap holder can mint.
    public entry fun mint(
        treasury_cap: &mut TreasuryCap<MULYONO_COIN>, 
        amount: u64,
        recipient: address, 
        ctx: &mut TxContext
    ) {
        // Mint amount to recipient
        coin::mint_and_transfer(treasury_cap, amount, recipient, ctx);
    }
}