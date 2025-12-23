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
            7,              // Jumlah desimal koin (seperti 18 pada ETH atau 9 pada SUI)
            b"MLYN",        // Simbol koin
            b"Mulyono Adventure Coin", // Nama koin
            b"Mulyono Adventure Coin - Join the epic journey!", // Deskripsi
            // URL Gambar untuk logo koin
            option::some(url::new_unsafe_from_bytes(b"https://i.pinimg.com/564x/6e/0f/05/6e0f057d6d82cb6a1f1054c2b3504f92.jpg")), 
            ctx
        );

        // Membekukan metadata agar tidak bisa diubah lagi (opsional, tapi disarankan untuk koin tetap)
        transfer::public_freeze_object(metadata);
        
        // Mentransfer TreasuryCap ke pengirim (deployer). 
        // TreasuryCap memberikan hak eksklusif untuk mencetak (mint) koin ini.
        transfer::public_transfer(treasury_cap, tx_context::sender(ctx));
    }

    /// mint: Fungsi untuk mencetak koin baru
    /// Hanya pengguna yang memiliki TreasuryCap yang bisa memanggil fungsi ini.
    public entry fun mint(
        treasury_cap: &mut TreasuryCap<MULYONO_COIN>, 
        amount: u64,
        recipient: address, 
        ctx: &mut TxContext
    ) {
        // Mencetak koin sebanyak 'amount' dan mengirimkannya langsung ke 'recipient'
        coin::mint_and_transfer(treasury_cap, amount, recipient, ctx);
    }
}