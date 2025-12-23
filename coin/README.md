# 🎮 Mulyono Adventure Coin (MLYN)

Cryptocurrency berbasis Sui blockchain dengan ticker **MLYN**.

---

## 📋 Project Info

| Item | Value |
|------|-------|
| **Coin Name** | Mulyono Adventure Coin |
| **Ticker** | MLYN |
| **Decimals** | 7 |
| **Package ID** | `0x2d4e35d209063a32540035792316b4cc73be2db6d00d2fdf1bf4c1792212bc04` |
| **Network** | Sui Testnet |
| **Description** | Join the epic journey! |

---

## 🚀 Quick Start

### Build & Test
```bash
sui move build
sui move test
```

### Deploy to Testnet
```bash
sui client publish --gas-budget 100000000
```

### Mint Coins
```bash
sui client call \
  --package 0x2d4e35d209063a32540035792316b4cc73be2db6d00d2fdf1bf4c1792212bc04 \
  --module mulyono_coin \
  --function mint \
  --args <TREASURY_CAP_ID> <AMOUNT> <RECIPIENT_ADDRESS> \
  --gas-budget 10000000
```

**Note**: Amount dengan decimal 7, contoh untuk 1000 MLYN = `10000000000`

---

## 📁 Project Structure

```
coin/
├── Move.toml           # Package configuration
├── sources/
│   └── coin.move       # Main smart contract
└── tests/
    └── coin_tests.move # Unit tests
```

---

## 🔑 Key Features

- ✅ ERC-20 like fungible token
- ✅ Mintable dengan TreasuryCap
- ✅ 7 decimal precision
- ✅ Deployed on Sui Testnet
- ✅ Full test coverage

---

## 🛠️ Development

### Prerequisites
- Sui CLI v1.62.0+
- VS Code dengan Move extensions

### Commands
```bash
# Build
sui move build

# Test
sui move test

# Check wallet
sui client active-address
sui client gas

# Deploy
sui client publish --gas-budget 100000000
```

---

## 📝 Contract Functions

### `init(otw, ctx)`
Initializes coin dengan metadata dan creates TreasuryCap.

### `mint(treasury_cap, amount, recipient, ctx)`
Mints coin baru ke recipient address.

**Parameters**:
- `treasury_cap`: TreasuryCap object
- `amount`: Jumlah dengan decimal (contoh: 10000000000 = 1000 MLYN)
- `recipient`: Address penerima
- `ctx`: Transaction context

---

## 🎯 Testnet Info

**TreasuryCap**: `0x9ac04b2e6f860298598ac2525bb073335e179d49b0b28bd41ab1aa05b2670d93`

Gunakan TreasuryCap ini untuk mint MLYN coins di testnet.

---

## 📚 Resources

- [Sui Documentation](https://docs.sui.io)
- [Move Book](https://move-book.com)
- [Sui Explorer](https://suiexplorer.com)

---

**Created**: 2025-12-21  
**License**: MIT
    