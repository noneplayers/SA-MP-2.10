# Horizon RP — RP System Locations on the Horizon Map

Where each roleplay system should live, mapped to the districts in
[MAP_LAYOUT.md](MAP_LAYOUT.md). Coordinates are the district centres from
`server/map_manifest.json` — fine-tune exact door positions in an editor
once the gamemode's interior/exterior logic is written.

| System | District | Anchor (x, y) | Notes |
|---|---|---|---|
| Police HQ | Downtown | 1560, -1320 | Next to plaza parking (1410, -1480) |
| Hospital | Downtown | 1560, -1320 | Place on a vanilla hospital exterior nearby; add Horizon signs |
| Fire station | La Mesa | 1950, -1650 | Industrial district, wide aprons for apparatus |
| Government / City Hall | Downtown | 1560, -1320 | Plaza frontage |
| Central bank | Horizon Financial District | 2320, -1180 | Tower cluster plaza |
| Car dealerships | La Mesa / Rockford | 1950, -1650 / -60, -1420 | Showroom blocks + parking structures |
| Mechanics / tuning | Horizon Motorplex | -1450, -450 | Garages row (cx-160, cy+90) |
| Restaurants / fast food | Rockford, Vespucci, Resort | see map | Foodmart, burger, pizza, diner models placed |
| Hotels / spawn residences | Horizon Resort, Island, Downtown | 350,-2130 / -1500,-1550 | Hotel models placed per district |
| Player houses (buyable) | Richman, Vinewood, Island | -120,-1080 / 1420,-820 | Mansion/house models with `forsale` signs |
| Airport operations | LSIA | 120, -1850 | Hangars, radar, security booths; runway kept clear |
| Port operations | Port of Los Santos | 2480, -1900 | Cranes, warehouses, customs booth |
| Racing | Horizon Motorplex | -1450, -450 | Drag strip + drift ring + grandstands |
| Public transport (Metro) | Horizon Metro | 1500,-1400 + 3 stations | Entrance props placed; train logic is gamemode code |
| Tech jobs / offices | Horizon Tech Park | -1020, -680 | Campus offices + data centres |
| Arena events | Horizon Arena | 1600, -1850 | Bleachers, stage, floodlights |
| Desert jobs / camping | Sandy Shores, Wildlands | -1650,1150 / -1700,1700 | Trailer park, camps, dam, quarry |

## Spawn points (already in `map_manifest.json`)

LSIA arrivals, Downtown plaza, Vespucci promenade, Horizon Island
marina, Horizon Motorplex paddock, Port gate, Sandy Shores store,
Chiliad summit viewpoint. Add per-faction spawns (LSPD, EMS, taxi)
inside the gamemode as systems are implemented — keep them inside the
district zones so the zone banner system (`horizon_zones.inc`) works.
