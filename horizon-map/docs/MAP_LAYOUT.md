# HORIZON RP — LOS SANTOS NEXT GENERATION WORLD: World Layout

> **Visual reference:** GTA V Los Santos (modern American architecture,
> skyscrapers, highways, beaches, port, airport, mountains).
> **Physical ground:** the GTA San Andreas landmass that this Android
> SA-MP client (repo root) already ships. No San Andreas neighbourhood
> layout is copied, and no GTA V map/assets are imported — the Horizon
> world is an original, expanded interpretation built with verified stock
> GTA SA/SA-MP models, streamed from the server.

## Engine reality check

- The client in this repo is a **GTA San Andreas Android / SA-MP** client.
  It loads the player's existing San Andreas files from
  `Android/data/com.samp.mobile/files/` (downloaded via
  `samp-mobile.shop/files/...`, see `UpdateService.java`).
- A real GTA V map **cannot** be dropped into that client: different
  engine, different formats (`.dff/.txd/.col` vs GTA V RPF/YTD/YFT),
  different scale. Anyone selling a "GTA V map for SA-MP Android" is
  selling a rebuilt/custom map under a marketing name.
- What **does** work today, on any SA-MP/open.mp server:
  1. **Server-side dynamic objects** (`CreateDynamicObject`, streamer
     plugin) — this pack. Zero client downloads, works with the stock
     client in this repo, fully testable in an editor.
  2. **Custom IMG pack** (`.dff/.txd/.col/.ide/.ipl`) installed into the
     client's `models/` folder — needed for *terrain* changes (true
     island landmass, new coastlines). This is the phase-2 step; see
     [BUILD_DFF_TXD.md](BUILD_DFF_TXD.md). It requires a legally owned
     copy of GTA SA PC tools (RW BSP / IMG Editor / Map Editor) and
     must be tested on a real device.

This folder delivers step 1 completely, plus the full design/layout for
step 2 so the custom terrain pack can be built district-by-district.

## Districts (18)

| # | District | SA coords (x, y) | Ground Z* | Role |
|---|----------|------------------|-----------|------|
| 1 | Downtown Los Santos | 1560, -1320 | 12 | Skyscraper core, plaza, banks, government |
| 2 | Vinewood Hills | 1420, -820 | 45 | Mansions, observatory viewpoint |
| 3 | Vespucci Beach | 430, -1980 | 6 | Beachfront, pier, promenade |
| 4 | Richman | -120, -1080 | 25 | Premium residential |
| 5 | Rockford | -60, -1420 | 14 | Luxury retail |
| 6 | La Mesa | 1950, -1650 | 10 | Industrial, factories, logistics |
| 7 | LSIA | 120, -1850 | 8 | International airport (runway kept clear) |
| 8 | Port of Los Santos | 2480, -1900 | 8 | Cranes, warehouses, cargo ships |
| 9 | Sandy Shores | -1650, 1150 | 35 | Desert town, trailer park |
| 10 | Mount Chiliad | -2280, 2480 | ~300 | Summit viewpoint, trails |
| 11 | **Horizon Island** | -1500, -1550 (water) | 0–4 | Villas, marina, hotels, causeway |
| 12 | **Horizon Financial District** | 2320, -1180 | 10 | Glass tower cluster, plaza, helipads |
| 13 | **Horizon Arena** | 1600, -1850 | 12 | Stadium bowl, stage, floodlights |
| 14 | **Horizon Motorplex** | -1450, -450 | 30 | Drag strip, drift ring, garages |
| 15 | **Horizon Resort** | 350, -2130 | 6 | Beach hotels, pier, promenade |
| 16 | **Horizon Metro** | 1500, -1400 (+3 stations) | 12 | Station entrances (underground = logic) |
| 17 | **Horizon Tech Park** | -1020, -680 | 18 | Offices, data centres, campus |
| 18 | **Horizon Wildlands** | -1700, 1700 | 55–90 | Forest camps, dam, quarry |

\* Ground Z values are **approximations** so the pack runs immediately.
Terrain height varies (especially Chiliad/Wildlands). Before shipping,
open each district once in a map editor (SAMP Map Editor / Medit),
snap buildings to the terrain, and regenerate. The generator is
deterministic — adjust the Z table in `tools/build_horizon_map.py` and
re-run it; never hand-edit the `.inc` files.

## Roads & connectivity

The San Andreas road network already connects every district above.
Horizon additions:

- **Horizon Island causeway** — road slabs + bridge supports from the
  island east edge (≈ -1330, -1550) to the airport coast (≈ -770, -1550).
- **Promenades** — Vespucci, Horizon Resort and Horizon Island waterfront
  palm/neon rows (objects, not terrain).
- **Motorplex drag strip** — uses the LV runway concrete; cone-lined lanes.
- Phase 2 (custom IMG): dedicated highway interchanges, tunnels and the
  island terrain mesh — see BUILD_DFF_TXD.md. Do not block vanilla roads
  with dynamic objects.

## Object budget

- **976 dynamic objects** generated (streamer handles this easily;
  per-player visible items are distance-limited).
- Only **verified stock model IDs** are used (checked against the
  Prineside GTA SA/SA-MP model database and the SA-MP wiki list).
  No invented IDs, no `.dff` files required for phase 1.
- Heaviest districts: Motorplex (119, mostly cones), Horizon Island (101),
  Downtown (82). Ships/towers use long draw distances (1500 m).

## Regenerating

```bash
python3 horizon-map/tools/build_horizon_map.py
# -> gamemode/horizon_map.inc, gamemode/horizon_zones.inc, server/map_manifest.json
```

## Testing checklist (per district, in-editor then in-game)

1. Load `horizon_rp.pwn` on a test server (streamer plugin required).
2. Teleport to each spawn in `map_manifest.json`; confirm the district
   zone name banner appears.
3. Walk/drive every district: no floating or buried buildings, no
   blocked roads, no object inside the vanilla terrain/buildings.
4. Check Z on Chiliad summit, Wildlands camps and Vinewood slopes first —
   these sit on sloped terrain.
5. Confirm draw distances: towers/ships visible from the airport and port.

## Phase 2 roadmap (custom DFF/TXD terrain pack)

1. Horizon Island terrain mesh (real landmass replacing modular bases).
2. Custom glass-tower set for the Financial District (original models).
3. Island causeway bridge mesh + interchange.
4. TXD texture budget for Android: ≤ 2048² per texture, compressed
   (DXT/ETC/PVR variants per GPU — the launcher already filters by GPU
   type in `UpdateService.getFilesInfo`).
5. LOD models + `COL` collision for every custom DFF; IDE/IPL entries;
   IMG archive signed off on a real Android device before release.

See [BUILD_DFF_TXD.md](BUILD_DFF_TXD.md) for the full phase-2 pipeline.
