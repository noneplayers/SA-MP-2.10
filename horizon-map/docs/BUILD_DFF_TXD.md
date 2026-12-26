# Horizon RP — Phase 2: Custom DFF/TXD Map Pack Pipeline

Phase 1 (this folder, `gamemode/horizon_map.inc`) needs **no client
files**: 976 streamer objects with verified stock model IDs.

Phase 2 replaces the placeholders with an original custom IMG pack so
Horizon Island becomes real terrain, the Financial District gets its own
glass towers, and the causeway gets a proper bridge mesh. This document
is the build spec. **Do not ship phase 2 until every item is tested on a
real Android device with this repo's client.**

> Legal note: build models/textures yourself or use assets you own/are
> licensed for. Never repackage Rockstar's GTA V or GTA SA files, and
> never redistribute the SA-MP Android client files from
> `samp-mobile.shop/files/` — players obtain those from the update
> service already wired into this launcher.

## Target layout on the device

The launcher downloads game files into the app's external files dir and
the SA-MP Android client loads the San Andreas `models/` folder from
there (`Android/data/com.samp.mobile/files/models/...` on device,
mirroring the update manifest paths). Your custom pack therefore ships
as an **additional IMG** (e.g. `models/horizon.img`) plus IDE/IPL lines,
delivered through the same update channel as the other game files —
never hardcoded into the APK, and never replacing `gta3.img` silently.

## Per-asset requirements

| Item | Requirement |
|---|---|
| DFF model | Original geometry, ≤ ~20k triangles for buildings, ≤ 2k for props |
| LOD | Every large model gets a `*_lod` DFF (½ resolution, no interior detail) |
| Collision | `.col` section for every walkable/driveable model (`RW BSP` / Map Editor export) |
| TXD textures | Original textures, power-of-two, ≤ 2048×2048 (buildings ≤ 1024²), mipmaps on |
| Android compression | Export DXT + ETC + PVR variants; the launcher already picks by GPU type (`UpdateService`: `.dxt.`/`.etc.`/`.pvr.`) |
| IDE entry | `modelid, dffname, txdname, drawdist, flags` — new IDs in the free SA-MP range, never overwriting stock IDs |
| IPL entry | `modelid, txdname, x, y, z, rx, ry, rz, interior, lodindex` |
| Naming | `hzr_` prefix for every model/texture (e.g. `hzr_isl_base01.dff`) |

## Tools (PC, Windows/Linux)

- **Blender** (or 3ds Max) + GTA SA DFF/TXD export scripts (Kam's / Den's
  scripts) for modelling.
- **IMG Editor / Crazy IMG Editor** to build `horizon.img`.
- **Map Editor (SA-MP) / Medit** to place IPL entries and verify Z.
- **RW BSP / collision exporter** for `.col` files.
- **TXD Workshop** for texture inspection/compression checks.

## Build order (district by district)

1. **Horizon Island terrain** — island mesh + sand/concrete TXDs,
   coastline collision, then re-place the phase-1 villas/marina on it.
2. **Horizon Financial District towers** — 3 original glass towers +
   LODs; keep phase-1 infill until tested.
3. **Causeway bridge** — deck, pylons, lamps; remove modular slabs.
4. **Arena shell + Motorplex buildings** — original shells, stock props stay.
5. **Texture pass** — one shared `hzr_city.txd` for signs/billboards with
   original Horizon branding (no Rockstar/GTA V logos).

## Streaming & memory budget (Android)

- Total custom IMG target: **≤ 120 MB** compressed on device.
- Draw distances: towers 1500 m, island terrain 2000 m, props 300 m.
- One texture atlas per district; no per-building TXDs.
- Test on a 3 GB RAM device: cold start, district-to-district driving,
  and the island causeway at sunset (worst-case overdraw).

## Release checklist

- [ ] Every model has DFF + TXD + COL + LOD, verified in IMG Editor.
- [ ] IDE/IPL entries added, no ID collisions with stock models.
- [ ] Pack installs via the launcher update channel (manifest entry with
      correct size), GPU variants respected.
- [ ] Tested on at least one DXT, one ETC and one PVR device (or emulator
      profiles) with this repo's client build.
- [ ] Phase-1 streamer objects for replaced areas removed to avoid
      duplicates (regenerate with the Python builder, don't hand-edit).
