import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSuiClientQuery, useSuiClient } from '@mysten/dapp-kit';
import { Hero } from '@/types';
import { CONTRACT_CONFIG } from '@/config/contract';

/**
 * useHeroes: Hook untuk mengelola data hero yang dimiliki user dan champion di arena.
 * Menangani pengambilan data (fetching), polling (refetch), dan parsing data dari format Move.
 */
export const useHeroes = (ownerAddress: string | null) => {
  const [leveledUpId, setLeveledUpId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const suiClient = useSuiClient();

  // 1. Mengambil Object Hero yang dimiliki oleh alamat (ownerAddress) saat ini.
  // Menggunakan standar 'getOwnedObjects' dengan filter tipe struct Hero.
  const {
    data: ownedObjects,
    isPending: isLoading,
    error,
    refetch: refreshHeroes
  } = useSuiClientQuery(
    'getOwnedObjects',
    {
      owner: ownerAddress || '',
      filter: {
        MatchAny: [
          // Filter untuk memuat Hero dari Package utama
          { StructType: `${CONTRACT_CONFIG.PACKAGE_ID}::${CONTRACT_CONFIG.MODULE_NAME}::Hero` },
          // Filter untuk memuat Hero dari Package versi lama (jika ada migrasi)
          ...(CONTRACT_CONFIG.LEGACY_PACKAGE_IDS || []).map(id => ({
            StructType: `${id}::${CONTRACT_CONFIG.MODULE_NAME}::Hero`
          }))
        ]
      },
      options: {
        showContent: true, // Memuat data field di dalam struct
        showDisplay: true, // Memuat metadata visual (image_url, name) dari Display Object
        showType: true     // Memuat informasi tipe lengkap object
      }
    },
    {
      enabled: !!ownerAddress,
      staleTime: 0,
      gcTime: 30000,
      refetchOnWindowFocus: true,
      refetchInterval: 10000, // Polling otomatis setiap 10 detik agar state sinkron
      refetchIntervalInBackground: false,
    }
  );

  // 2. Mengambil log pertarungan (Battle Logs) melalui event blockchain.
  // Ini menghindari penyimpanan history pertarungan di state on-chain yang mahal harganya.
  const { data: eventData } = useSuiClientQuery('queryEvents', {
    query: {
      MoveEventType: `${CONTRACT_CONFIG.PACKAGE_ID}::${CONTRACT_CONFIG.MODULE_NAME}::BattleResult`
    }
  }, {
    enabled: !!ownerAddress,
    refetchInterval: 10000
  });

  // Algoritma Parsing Battle Logs: Mengubah event blockchain menjadi format log yang rapi
  const battleLogs = eventData?.data?.map((evt: any) => {
    const data = evt.parsedJson;
    return {
      id: evt.id.txDigest + '-' + evt.id.eventSeq,
      heroId: data.hero_id,
      heroName: data.hero_name,
      monsterLevel: Number(data.monster_level),
      won: data.won,
      xpGained: Number(data.xp_gained),
      coinsGained: Number(data.coins_gained || 0),
      hpRemaining: Number(data.hp_remaining),
      battleLog: data.battle_log || [],
      timestamp: Number(evt.timestampMs || Date.now())
    };
  }).filter(log => log.heroId) || [];

  // Sortir log agar yang terbaru muncul paling atas
  battleLogs.sort((a, b) => b.timestamp - a.timestamp);

  // 3. Algoritma Mapping: Mengonversi format Move Object JSON mentah ke Interface 'Hero' TypeScript.
  const heroes: Hero[] = ownedObjects?.data?.map((obj: any) => {
    const content = obj.data?.content;
    const display = obj.data?.display?.data;

    if (!content || (content.dataType !== 'moveObject')) {
      return null;
    }

    const fields = content.fields;

    // Memetakan field Move ke properti object di frontend
    return {
      id: obj.data?.objectId || '',
      type: content.type || obj.data?.type || '',
      name: fields.name || display?.name || 'Unknown Hero',
      imageUrl: fields.image_url || display?.image_url || '',
      stats: {
        hp: Number(fields.hp || 100),
        maxHp: Number(fields.max_hp || fields.hp || 100),
        damage: Number(fields.damage || 10),
        defense: Number(fields.defense || 5),
        exp: Number(fields.exp || 0),
        level: Number(fields.level || 1),
        cakra: fields.cakra || 'Unknown',
        element: Number(fields.element || 0),
        rarity: Number(fields.rarity || 0),
        stamina: Number(fields.stamina || 0),
        maxStamina: Number(fields.max_stamina || 100),
        lastUpdate: Number(fields.last_update || 0)
      },
      owner: obj.data?.owner?.AddressOwner || '',
      createdAt: Date.now()
    };
  }).filter((hero: Hero | null): hero is Hero => hero !== null) || [];

  // 4. Mengambil daftar "Arena Champions" (Semua hero yang ada di seluruh jaringan).
  // Menggunakan queryObjects untuk memuat hero milik user lain di arena.
  const { data: allHeroesData } = useQuery({
    queryKey: ['arenaChampions'],
    queryFn: () => (suiClient as any).queryObjects({
      filter: {
        StructType: `${CONTRACT_CONFIG.PACKAGE_ID}::${CONTRACT_CONFIG.MODULE_NAME}::Hero`
      },
      options: {
        showContent: true,
        showDisplay: true
      }
    }),
    enabled: !!ownerAddress,
    staleTime: 60000
  });

  // Mapping untuk Arena Champions
  const arenaChampions: Hero[] = (allHeroesData as any)?.data?.map((obj: any) => {
    const fields = obj.data?.content?.fields;
    const display = obj.data?.display?.data;
    if (!fields) return null;
    return {
      id: obj.data?.objectId || '',
      type: obj.data?.content?.type || '',
      name: fields.name || display?.name || 'Grand Champion',
      imageUrl: fields.image_url || display?.image_url || '',
      stats: {
        hp: Number(fields.hp || 100),
        maxHp: Number(fields.max_hp || 100),
        damage: Number(fields.damage || 10),
        defense: Number(fields.defense || 5),
        exp: Number(fields.exp || 0),
        level: Number(fields.level || 1),
        cakra: fields.cakra || 'Neutral',
        rarity: Number(fields.rarity || 0),
        element: Number(fields.element || 0),
        stamina: Number(fields.stamina || 100),
        maxStamina: Number(fields.max_stamina || 100),
        lastUpdate: Number(fields.last_update || 0)
      },
      owner: obj.data?.owner?.AddressOwner || '',
      createdAt: Date.now()
    };
  }).filter((h: any): h is Hero => h !== null && h.owner !== ownerAddress) || []; // Filter: Jangan tampilkan hero milik kita sendiri

  return {
    heroes,
    battleLogs,
    arenaChampions,
    leveledUpId,
    isLoading,
    error,
    refreshHeroes: () => {
      // Manual refresh: Memaksa invalidasi cache agar query terpanggil ulang
      queryClient.invalidateQueries({ queryKey: ['getOwnedObjects', ownerAddress] });
      queryClient.invalidateQueries({ queryKey: ['queryObjects'] });
    }
  };
};