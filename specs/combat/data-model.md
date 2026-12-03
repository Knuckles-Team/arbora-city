# CITY-COMBAT — Data model

## Types

| Type | Fields | Row |
|---|---|---|
| `WeaponDefinition` | `id: string`, `class: 'handgun' \| 'smg' \| 'rifle' \| 'shotgun' \| 'sniper' \| 'launcher'`, `damage: 10..100`, `rps: 1..15`, `recoil: 0.1..0.8`, `magazine: 1..30`, `range: 50..2000`, `modes: FireMode[]`, `slots: SlotKind[]`, `ammo: AmmoType` | `CITY-COMBAT-R001.1`, `CITY-COMBAT-R002.1` |
| `WeaponInstance` | `def: string`, `state: WeaponState`, `mag: number`, `reserve: number`, `durability: 0..100`, `heat: 0..100`, `attachments: Attachment[]`, `variant: BulletVariant` | `CITY-COMBAT-R013` |
| `DamagePacket` | `amount: number`, `type: DamageType`, `source: string`, `zone: HitZone`, `point: [number, number, number]` | `CITY-COMBAT-R021.1` |
| `Attachment` | `id: string`, `kind: SlotKind`, `class: string[]`, `mods: Record<string, number>` | `CITY-COMBAT-R015.1` |
| `WantedState` | `machine: 'Clear' \| 'Wanted' \| 'Searching' \| 'Busted'`, `level: 0..5`, `timerMs: number`, `lastSeen: [number, number, number] \| null` | `CITY-COMBAT-R030.1` |

## Tables

| Table | Key | Value |
|---|---|---|
| Hit zone multiplier | zone | head 2.0, chest 1.0, gut 0.9, arm 0.7, limb 0.6 |
| Bullet variant | variant | damage and penetration multipliers, effect id |
| Crime level | crime kind | levels added, witness range |
| Reload time | weapon class | seconds |
