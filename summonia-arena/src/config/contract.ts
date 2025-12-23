// Contract configuration
export const CONTRACT_CONFIG = {
  // Update this with your actual deployed package ID from testnet
  PACKAGE_ID: '0xde54f4c588f5646585ff27722190a2ac94cbef32934c40639c9a29e931c6575c', // Evolution Protocol v1
  LEGACY_PACKAGE_IDS: [
    '0xe0faefcc850546e20da8cd6468c3457dc517a13b79069af76dc02dfd39b9de80',
    '0x6b0b2792c7c30ce9d2c6451d33daa8a6c3163ca95714cafd02ca75c63ff2b223',
    '0xd4399f1b0061553a9047251e4ce476989ad64a82aff6ad462ca0a157b210b649',
    '0xf1cc1727bdf0652954892860fd918ed63adde53b207db8c353b95276fa9e6347',
    '0x7d6843636f7f9bb11b258b5a8a0c508973de5f66400a4cac0f0e5981da18134e'
  ],
  MODULE_NAME: 'hero',
  TREASURY_CAP_ID: '0x9b5cc49a3e6ed5ca20e9d3065ae3b44f75d8a4ed6928d3a75082d99e8a975e2e', // Real ID for rewards

  // Network configuration
  NETWORK: 'testnet',

  // Contract functions
  FUNCTIONS: {
    MINT_HERO: 'mint_hero',
    TRAIN_HERO: 'train_hero',
  }
};

// Helper to get full function target
export const getFunctionTarget = (functionName: string) => {
  return `${CONTRACT_CONFIG.PACKAGE_ID}::${CONTRACT_CONFIG.MODULE_NAME}::${functionName}`;
};