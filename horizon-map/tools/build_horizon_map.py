#!/usr/bin/env python3
"""
HORIZON RP — LOS SANTOS NEXT GENERATION WORLD world builder (server-side map pack).

Generates, from the district definitions below:
  * gamemode/horizon_map.inc    - all CreateDynamicObject() calls, grouped by district
  * gamemode/horizon_zones.inc  - streamer areas with names (OnPlayerEnterDynamicArea)
  * server/map_manifest.json    - machine-readable manifest (districts, spawns, counts)

Design rules (see docs/MAP_LAYOUT.md):
  * GTA V Los Santos is the visual/architectural reference. No San Andreas
    neighbourhood layout is copied; the San Andreas landmass is only the
    physical ground the Horizon world is built on.
  * Only stock SA-MP/GTA SA object IDs that were verified against the
    Prineside model database / SA-MP wiki list are used. No IDs are invented.
  * Every district is placed on open/flat land (or water, for the island)
    so nothing collides with the vanilla buildings underneath. Ground Z
    values are approximations and MUST be fine-tuned once in an editor
    (Map Editor / Medit) before shipping — see docs/BUILD_DFF_TXD.md.
  * Original DFF/TXD packs (Horizon Island terrain, custom towers, ...) are
    a separate, later step. This pack uses stock models only, so it runs on
    any SA-MP / open.mp server with the streamer plugin today.

Usage:
    python3 build_horizon_map.py
"""

import json
import math
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAMEMODE_DIR = os.path.join(ROOT, "gamemode")
SERVER_DIR = os.path.join(ROOT, "server")

random.seed(20261223)  # deterministic output

# ----------------------------------------------------------------------------
# Object catalogue (verified IDs only)
# ----------------------------------------------------------------------------
# Skyscrapers / offices
SKYSCRAPER_BIG = 9900      # big skyscraper (SF tower)
SKYSCRAPER = 4563          # sky scraper
OFFICE_A = 4017            # offblokA_LAn
OFFICE_B = 4021            # Officessml1_lan
OFFICE_C = 4023            # newdbbuild_lan04
OFFICE_D = 4113            # LanOfficeBlok1
OFFICE_E = 4193            # officeblok1_Lan
OFFICE_F = 3781            # Lan2officeflrs
OFFICE_G = 4005            # decoblok2_LAn
OFFICE_H = 4006            # eastcolumb1_LAn
OFFICE_I = 4008            # decoblok1_LAn
OFFICE_J = 4033            # fightplaza1_LAn
OFFICE_K = 6087            # offven01_law
OFFICE_L = 6088            # offven05_law
OFFICE_M = 5735            # studoff_law
OFFICE_N = 5736            # studoff02_law
OFFICE_O = 13006           # sw_office1
OFFICE_P = 10063           # aprtmnts02_sfe
APARTMENT = 10063

# Houses / villas / trailers / desert homes
MANSION = 9227             # moresfnshit20 (large house)
HOUSE_SMALL = 15031        # lasmall1_sv
DESERT_HOUSE_A = 11441     # des_pueblo5
DESERT_HOUSE_B = 11444     # des_pueblo2
DESERT_HOUSE_C = 11459     # des_pueblo11 (poor small concrete house)
DESERT_HOUSE_D = 11426     # des_adobe03
SHACK = 12991              # sw_shack02
TRAILERS = [3167, 3169, 3170, 3171, 3172, 3173, 3174, 3175]
LOGHUT_A = 3415            # CE_loghut1
LOGHUT_B = 3417            # CE_loghut02

# Hotels / restaurants / shops
HOTEL_A = 4141             # Hotelexterior1_LAn
HOTEL_B = 14674            # hotelferns1_LAn
HOTEL_C = 14675            # Hotelatrium_LAn
HOTEL_D = 15034            # hotelgen_sv
MOTEL_A = 15029            # genmotel2_sv
MOTEL_B = 15030            # genmotel_sv
MOTEL_C = 3436             # motel03_lvs
RESTAURANT_A = 18239       # cuntw_restrnt1
RESTAURANT_B = 18237       # cuntw_dinerwst
BURGER = 6257              # burger01_LAw
BURGER2 = 5814             # lawncluckbel
PIZZA = 13361              # CE_pizza1
SHOP_FOODMART = 4022       # Foodmart1_lan
SHOP_LIQUOR = 17577        # Liquorstore01_LAe2
SHOP_GENERAL = 17066       # cw2_genstore
SHOP_FLAT = 12951          # sw_shopflat01
SHOP_MUSIC = 12947         # sw_musicstore01

# Industrial / port
WAREHOUSE_A = 10844        # gen_whouse01_SFSe
WAREHOUSE_B = 10845        # gen_whouse02_SFSe
WAREHOUSE_C = 10846        # gen_whouse03_SFSe
WAREHOUSE_D = 11093        # gen_whouse02_SFS
WAREHOUSE_E = 11543        # des_warehs
WAREHOUSE_F = 8059         # vgswrehse07
WAREHOUSE_G = 8063         # vgswrehse16
WAREHOUSE_H = 8064         # vgswrehse05
FACTORY_A = 13059          # CEfact03
FACTORY_B = 13061          # CE_factcomp2
FACTORY_TANKS = 13198      # CE_waretank
SPRUNK_FACTORY = 12847     # sprunk_fact
DOCK_CRANE = 3620          # redockrane_LAS
DOCK_WALL = 3753           # dockwall_LAS2
DOCK_BARRIER = 3578        # DockBarr1_LA
CARGO_SHIP_A = 5154        # dk_cargoshp03d
CARGO_SHIP_B = 5156        # dk_cargoshp24d
CARGO_SHIP_C = 5158        # dk_cargoshp76d
CARGO_HULL = 5160          # dkcargohull2d
FREIGHTER = 10230          # freighter_sfe
CAR_SHIP = 10793           # car_ship_03_SFSe
CONTAINER_CRANES = [1376, 1378, 1386, 1387, 1388, 1389, 1390, 1391, 1392, 1393, 1394, 1395]
TOWER_CRANES = [1383, 1384, 1380, 1381]

# Airport
HANGAR_A = 3932            # hanger
HANGAR_B = 3939            # hanger01
RADAR_BIG = 1682           # ap_radar1_01
RADAR_SMALL = 10810        # ap_smallradar1_SFSe
JUMBO_JET = 1683           # ap_jumbo_01
LEARJET = 1681             # ap_learjet1_01
PLANE_BIG = 2510           # MODEL_PLANE_BIG2
HELIPAD = 4726             # libtwrhelipd_LAn2
HELIPORT = 6973            # shamheliprt1
SEC_BOOTH = 3881           # airsecbooth_SFSe
BAG_BELT = 3969            # BAG_BELT2

# Beach / sea / marina
PIER_MAIN = 6300           # Pier04_LAw2
JETTY_A = 6188             # gaz_pier2
JETTY_B = 6189             # gaz_pier1
JETTY_WOOD = 3406          # cxref_woodjetty
BEACH_BALL = 1598          # beach-ball

# Roads / bridges / modular island ground
ISLAND_BASE = 18751        # IslandBase1
PLANE_GRASS = 19529        # Plane125x125Grass1
PLANE_SAND = 19530         # Plane125x125Sand1
PLANE_CONC = 19531         # Plane125x125Conc1
PLANE_CONC_M = 19538       # Plane62_5x125Conc1
ROAD_15x62 = 19533         # 15x62_5Road1
ROAD_INTER_A = 19534       # 15x15RoadInters1
ROAD_INTER_B = 19535       # 15x15RoadInters2
ROAD_CORNER = 19788        # 15x15RoadCorner1
ROAD_40M = 18788           # MRoad40m
BRIDGE_SEGMENT = 3925      # bridge_1
BRIDGE_RAMP = 18802        # MBridgeRamp1
BRIDGE_SUPPORT = 4091      # supports07_LAn

# Sports / arena / motorplex
BLEACHER = 3819            # bleacher_SFSx
STADIUM_LIGHT = 1278       # tall stadium light
SKATE_TRACK = 13801        # cunte_skatetrak

# Garages / petrol / parking
GARAGE = 11504             # des_garagew
GARAGE_CANOPY = 11505      # des_garwcanopy
GARAGE_BLOCK = 5401        # laegarages1nw
PETROL_A = 5409            # laepetrol1a
PETROL_B = 3187            # nt_gasstation
PETROL_C = 12853           # sw_gas01 (Sandy Shores)
PARKING_A = 4638           # paypark_lan01
PARKING_B = 4639           # paypark_lan02
PARKING_C = 4640           # paypark_lan03
PARKING_D = 4642           # paypark_lan (Willowfield)
CARPARK_MULTI = 19798      # LSACarPark1
CARPARK_MULTI_B = 19800    # LSBCarPark1

# Street furniture / signs / fences
PALM_TALL = 710            # Palm Tree
PALM_SHORT = 711           # Short Palm Tree
PALM_COCO = 712            # Short&Thick Coconut Tree
PALM_STAND = 716           # Palm Tree on a Stand
PALM_BIG_STAND = 718       # Big Palm Tree on a Stand
PALM_KB = 629              # veg_palmkb5
PALM_KB2 = 630             # veg_palmkb8
STREET_TREE_A = 737        # aw_streettree3
STREET_TREE_B = 738        # aw_streettree2
STREET_TREE_C = 792        # aw_streettree1
PINE_A = 655               # pinetree06
PINE_B = 657               # pinetree02
PINE_C = 660               # pinetree03
CEDAR = 765                # Cedar2_hi
DEAD_TREE_A = 829          # DEAD_TREE_3
DEAD_TREE_B = 830          # DEAD_TREE_2
JOSHUA_A = 674             # sm_des_josh_lrg1
JOSHUA_B = 676             # sm_des_josh_sml1
GRASS_CLUMP = 19837        # GrassClump1
ROCK_BIG = 2936            # kmb_rock
ROCK_SMALL = 1207          # tiny_rock
QUARRY_ROCK = 1304         # dyn_quarryrock02

SAT_DISH_SMALL = 1596      # small satellite dish
PALM_PLANTER = 1597        # palm tree street planter
HYDRANT = 1211             # fire_hydrant
BOLLARD = 1214             # bollard
BOLLARD_LIGHT = 1215       # bollardlight
PHONE_BOOTH = 1216         # phonebooth1
TRAFFIC_CONE = 1238        # trafficcone
PETROL_PUMP = 1244         # petrolpump
PARKING_METER = 1269       # parkingmeter
NEWSSTAND_A = 1285         # newstandnew5
NEWSSTAND_B = 1289         # newstandnew1
HOTDOG_CART = 1340         # chillidogcart
ICE_CART = 1341            # icescart_prop
SIGN_STREET_A = 1443       # DYN_STREET_SIGN_1
SIGN_STREET_B = 1444       # DYN_STREET_SIGN_2
BANNER_A = 2655            # CJ_BANNER1
BANNER_B = 2657            # CJ_BANNER03
BANNER_C = 2692            # CJ_BANNER10
BANNER_D = 2695            # CJ_BANNER13
BANNER_E = 2696            # CJ_BANNER14
BANNER_F = 2719            # CJ_BANNER15
BANNER_G = 2720            # CJ_BANNER16
BANNER_H = 2721            # CJ_BANNER17
BANNER_I = 2722            # CJ_BANNER18
SHOP_SIGN = 2363           # CJ_SHOP_SIGN_1
FORSALE_A = 19470          # forsale01
FORSALE_B = 19471          # forsale02
NEON_RED = 18647           # RedNeonTube1
NEON_BLUE = 18648          # BlueNeonTube1
NEON_GREEN = 18649         # GreenNeonTube1
NEON_YELLOW = 18650        # YellowNeonTube1
NEON_WHITE = 18652         # WhiteNeonTube1
FENCE_IRON = 1419          # DYN_F_IRON_1
FENCE_MESH = 1412          # DYN_MESH_2
FENCE_WOOD = 19865         # MIFenceWood1
FENCE_PANEL = 19868        # MeshFence1
GATE_METAL = 19870         # MetalGate1
SPORTS_WALL = 2395         # CJ_SPORTS_WALL
ROAD_BARRIER = 1423        # DYN_ROADBARRIER_4
CONCRETE_1 = 18762         # Concrete1mx1mx5m
CONCRETE_3 = 18763         # Concrete3mx3mx5m
CONCRETE_5 = 18764         # Concrete5mx5mx5m
CONCRETE_10 = 18765        # Concrete10mx10mx5m
CONCRETE_10x1 = 18766      # Concrete10mx1mx5m
GIRDER = 14396             # girders01
METAL_PANEL_A = 19843      # MetalPanel1
METAL_PANEL_B = 19844      # MetalPanel2
DAM_CRANE_A = 16355        # dam_gencrane01
DAM_CRANE_B = 16356        # dam_gencrane02
QUARRY_CRANE = 16328       # quarry_crane

# ----------------------------------------------------------------------------
# District definitions. Coordinates are GTA San Andreas world coordinates.
# `ground_z` is the approximate terrain height at the district centre; every
# building is sunk 1.5 m below it. Re-check Z in an editor before shipping.
# ----------------------------------------------------------------------------

DISTRICTS = [
    # key, pawn function suffix, display name, centre x/y, ground z, radius
    ("downtown",  "Downtown",  "Downtown Los Santos",          1560.0, -1320.0, 12.0, 260.0),
    ("vinewood",  "Vinewood",  "Vinewood Hills",               1420.0,  -820.0, 45.0, 300.0),
    ("vespucci",  "Vespucci",  "Vespucci Beach",                430.0, -1980.0,  6.0, 220.0),
    ("richman",   "Richman",   "Richman Premium Residential",  -120.0, -1080.0, 25.0, 240.0),
    ("rockford",  "Rockford",  "Rockford Luxury District",      -60.0, -1420.0, 14.0, 200.0),
    ("lamesa",    "LaMesa",    "La Mesa Industrial",           1950.0, -1650.0, 10.0, 280.0),
    ("lsia",      "LSIA",      "Los Santos International Airport", 120.0, -1850.0, 8.0, 380.0),
    ("port",      "Port",      "Port of Los Santos",           2480.0, -1900.0,  8.0, 320.0),
    ("sandyshores","SandyShores","Sandy Shores (Bone County)", -1650.0,  1150.0, 35.0, 300.0),
    ("chiliad",   "Chiliad",   "Mount Chiliad Region",        -2280.0,  2480.0, 300.0, 420.0),
    ("h_island",  "HorizonIsland","Horizon Island",            -1500.0, -1550.0,  2.0, 320.0),
    ("h_financial","HorizonFinancial","Horizon Financial District", 2320.0, -1180.0, 10.0, 300.0),
    ("h_arena",   "HorizonArena","Horizon Arena",              1600.0, -1850.0, 12.0, 240.0),
    ("h_motorplex","HorizonMotorplex","Horizon Motorplex",    -1450.0,  -450.0, 30.0, 380.0),
    ("h_resort",  "HorizonResort","Horizon Resort",             350.0, -2130.0,  6.0, 220.0),
    ("h_metro",   "HorizonMetro","Horizon Metro",               1500.0, -1400.0, 12.0, 200.0),
    ("h_tech",    "HorizonTech","Horizon Tech Park",          -1020.0,  -680.0, 18.0, 280.0),
    ("h_wildlands","HorizonWildlands","Horizon Wildlands",    -1700.0,  1700.0, 60.0, 380.0),
]

SPAWNS = [
    # name, x, y, z, angle
    ("Los Santos International Airport", 120.0, -1950.0, 12.0, 90.0),
    ("Downtown Los Santos",              1560.0, -1300.0, 16.0, 180.0),
    ("Vespucci Beach",                    430.0, -2000.0, 10.0, 270.0),
    ("Horizon Island Marina",           -1500.0, -1550.0,  8.0, 90.0),
    ("Horizon Motorplex",               -1450.0,  -450.0, 34.0, 0.0),
    ("Port of Los Santos",              2480.0, -1900.0, 12.0, 180.0),
    ("Sandy Shores",                    -1650.0,  1150.0, 39.0, 90.0),
    ("Mount Chiliad Viewpoint",         -2280.0,  2480.0, 305.0, 0.0),
]

# (model, x, y, z, rx, ry, rz, stream, draw)  -- filled by builders below
objects = []
district_counts = {}


def add(district, model, x, y, z, rz=0.0, rx=0.0, ry=0.0, stream=300.0, draw=None):
    if draw is None:
        draw = stream
    objects.append((district, model, float(x), float(y), float(z),
                    float(rx), float(ry), float(rz), float(stream), float(draw)))
    district_counts[district] = district_counts.get(district, 0) + 1


def grid(district, cx, cy, z, models, cols, rows, dx, dy, rz=0.0, sink=1.5,
         stream=400.0, draw=None):
    for r in range(rows):
        for c in range(cols):
            m = models[(r * cols + c) % len(models)]
            x = cx + (c - (cols - 1) / 2.0) * dx
            y = cy + (r - (rows - 1) / 2.0) * dy
            add(district, m, x, y, z - sink, rz=rz, stream=stream, draw=draw)


def row(district, x1, y1, x2, y2, z, n, model, rz=0.0, stream=250.0):
    for i in range(n):
        t = i / max(1, n - 1) if n > 1 else 0.0
        add(district, model, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, z,
            rz=rz, stream=stream)


def ring(district, cx, cy, z, radius, n, model, stream=250.0, face_center=True):
    for i in range(n):
        a = 2.0 * math.pi * i / n
        rz = (-math.degrees(a) - 90.0) if face_center else 0.0
        add(district, model, cx + radius * math.cos(a), cy + radius * math.sin(a),
            z, rz=rz, stream=stream)


def scatter(district, cx, cy, z, radius, n, models, stream=250.0, rz_random=True):
    for _ in range(n):
        a = random.uniform(0, 2 * math.pi)
        r = radius * math.sqrt(random.uniform(0.05, 1.0))
        add(district, random.choice(models),
            cx + r * math.cos(a), cy + r * math.sin(a), z,
            rz=random.uniform(0, 360) if rz_random else 0.0, stream=stream)


def street_line(district, x1, y1, x2, y2, z, models, spacing=35.0):
    """Palms / street trees along a boulevard."""
    length = math.hypot(x2 - x1, y2 - y1)
    n = max(2, int(length / spacing))
    for i in range(n + 1):
        t = i / n
        m = models[i % len(models)]
        add(district, m, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, z,
            rz=random.uniform(0, 360), stream=250.0)


GZ = {d[0]: d[5] for d in DISTRICTS}  # ground z by key

# ----------------------------------------------------------------------------
# Builders (one per district)
# ----------------------------------------------------------------------------

def build_downtown():
    d, z = "downtown", GZ["downtown"]
    # New infill office blocks around the plaza (open lots, east & west edges)
    for (m, x, y, rz) in [(OFFICE_D, 1450, -1200, 0), (OFFICE_A, 1450, -1440, 90),
                          (OFFICE_E, 1670, -1200, 180), (OFFICE_B, 1670, -1440, 270)]:
        add(d, m, x, y, z - 1.5, rz=rz, stream=600.0, draw=1000.0)
    # Rooftop details on the infill towers
    for (x, y) in [(1450, -1200), (1670, -1440)]:
        add(d, HELIPAD, x, y, z + 38.0, stream=600.0, draw=1000.0)
        add(d, SAT_DISH_SMALL, x + 12, y + 8, z + 39.0, rz=45, stream=400.0)
        add(d, SAT_DISH_SMALL, x - 10, y - 6, z + 39.0, rz=200, stream=400.0)
    # Digital billboards / banners on the boulevard
    for i, m in enumerate([BANNER_A, BANNER_B, BANNER_C, BANNER_D, BANNER_E, BANNER_F]):
        add(d, m, 1480 + i * 32, -1310, z + 14.0, rz=90, stream=500.0)
    # Plaza: neon edge lighting, bollard lights, palms
    row(d, 1470, -1360, 1650, -1360, z + 0.5, 13, NEON_WHITE, stream=200.0)
    ring(d, 1560, -1320, z + 0.3, 55.0, 16, BOLLARD_LIGHT, stream=200.0)
    street_line(d, 1400, -1280, 1720, -1280, z, [PALM_TALL, PALM_STAND], 40.0)
    street_line(d, 1400, -1370, 1720, -1370, z, [PALM_TALL, PALM_BIG_STAND], 40.0)
    # Street life: newsstands, phone booths, hydrants, parking meters
    for (m, x, y, rz) in [(NEWSSTAND_A, 1505, -1345, 0), (NEWSSTAND_B, 1615, -1295, 180),
                          (PHONE_BOOTH, 1520, -1270, 90), (PHONE_BOOTH, 1600, -1375, 270)]:
        add(d, m, x, y, z, rz=rz, stream=200.0)
    for (x, y) in [(1460, -1330), (1560, -1260), (1660, -1330), (1560, -1390)]:
        add(d, HYDRANT, x, y, z, stream=150.0)
    row(d, 1490, -1245, 1630, -1245, z, 8, PARKING_METER, stream=150.0)
    # Multi-storey parking structures
    add(d, PARKING_A, 1410, -1480, z - 1.5, rz=0, stream=400.0)
    add(d, PARKING_B, 1710, -1150, z - 1.5, rz=90, stream=400.0)
    add(d, CARPARK_MULTI, 1560, -1120, z - 1.5, rz=0, stream=500.0)


def build_vinewood():
    d, z = "vinewood", GZ["vinewood"]
    # Hillside mansions
    grid(d, 1420, -820, z, [MANSION, HOUSE_SMALL, MANSION, HOUSE_SMALL],
         3, 2, 70, 70, sink=1.5, stream=400.0)
    # Observatory terrace: dish, sign gantry with banners, viewpoint fence
    add(d, SAT_DISH_SMALL, 1330, -760, z + 6.0, rz=120, stream=400.0)
    for i, m in enumerate([BANNER_A, BANNER_B, BANNER_C, BANNER_D, BANNER_E, BANNER_F, BANNER_G, BANNER_H]):
        add(d, m, 1500 + i * 14, -700, z + 10.0, rz=0, stream=500.0)
    add(d, GIRDER, 1550, -703, z + 4.0, rz=0, stream=300.0)
    ring(d, 1420, -820, z + 0.5, 120.0, 14, FENCE_IRON, stream=200.0)
    # For-sale signs, trees, rocks
    for (x, y) in [(1380, -870), (1470, -790), (1440, -900)]:
        add(d, FORSALE_A, x, y, z, rz=random.uniform(0, 360), stream=200.0)
    scatter(d, 1420, -820, z, 160.0, 26, [STREET_TREE_C, PINE_C, CEDAR, GRASS_CLUMP], stream=300.0)
    scatter(d, 1420, -820, z, 180.0, 8, [ROCK_SMALL, ROCK_BIG], stream=250.0)


def build_vespucci():
    d, z = "vespucci", GZ["vespucci"]
    # Beachfront houses set back from the sand
    grid(d, 430, -1920, z, [MANSION, HOUSE_SMALL], 4, 1, 55, 40, sink=1.5, stream=350.0)
    # Pier + jetties
    add(d, PIER_MAIN, 470, -2080, z - 1.0, rz=180, stream=400.0)
    add(d, JETTY_B, 380, -2050, z - 0.5, rz=180, stream=300.0)
    add(d, JETTY_A, 560, -2050, z - 0.5, rz=180, stream=300.0)
    # Promenade: palms, planters, bollard lights, food carts, shops
    street_line(d, 300, -2020, 620, -2020, z, [PALM_TALL, PALM_COCO, PALM_KB], 35.0)
    row(d, 310, -2045, 610, -2045, z, 10, PALM_PLANTER, stream=200.0)
    row(d, 310, -1995, 610, -1995, z + 0.3, 12, BOLLARD_LIGHT, stream=200.0)
    for (m, x, y, rz) in [(HOTDOG_CART, 360, -2010, 90), (ICE_CART, 500, -2010, 270),
                          (SHOP_FOODMART, 330, -1960, 0), (BURGER, 540, -1960, 180)]:
        add(d, m, x, y, z, rz=rz, stream=250.0)
    # Beach dressing
    scatter(d, 430, -2100, z, 120.0, 10, [BEACH_BALL, PALM_SHORT], stream=200.0)


def build_richman():
    d, z = "richman", GZ["richman"]
    grid(d, -120, -1080, z, [MANSION, MANSION, HOUSE_SMALL, MANSION],
         3, 2, 65, 65, sink=1.5, stream=400.0)
    # Garden walls + gates
    for (x, y, rz) in [(-200, -1030, 0), (-40, -1030, 0), (-120, -1130, 0), (-200, -1130, 90)]:
        add(d, GATE_METAL, x, y, z, rz=rz, stream=200.0)
    row(d, -230, -1045, -10, -1045, z + 0.5, 8, FENCE_WOOD, stream=200.0)
    row(d, -230, -1115, -10, -1115, z + 0.5, 8, FENCE_WOOD, stream=200.0)
    street_line(d, -260, -1000, 20, -1000, z, [STREET_TREE_A, STREET_TREE_B], 40.0)
    for (x, y) in [(-180, -1020), (-60, -1140)]:
        add(d, FORSALE_B, x, y, z, rz=random.uniform(0, 360), stream=200.0)


def build_rockford():
    d, z = "rockford", GZ["rockford"]
    # Luxury retail blocks
    grid(d, -60, -1420, z, [SHOP_FLAT, OFFICE_M, SHOP_MUSIC, OFFICE_N],
         3, 2, 55, 55, sink=1.5, stream=350.0)
    add(d, SHOP_LIQUOR, -150, -1470, z, rz=0, stream=300.0)
    add(d, SHOP_GENERAL, 30, -1370, z, rz=180, stream=300.0)
    # Banner-lined luxury boulevard + parking
    for i, m in enumerate([BANNER_F, BANNER_G, BANNER_H, BANNER_I]):
        add(d, m, -140 + i * 28, -1420, z + 12.0, rz=90, stream=400.0)
    add(d, PARKING_C, -170, -1350, z - 1.5, rz=0, stream=350.0)
    street_line(d, -180, -1460, 60, -1460, z, [PALM_STAND, PALM_PLANTER], 35.0)
    row(d, -160, -1390, 40, -1390, z, 7, PARKING_METER, stream=150.0)


def build_lamesa():
    d, z = "lamesa", GZ["lamesa"]
    grid(d, 1950, -1650, z,
         [WAREHOUSE_A, WAREHOUSE_B, WAREHOUSE_C, WAREHOUSE_D, WAREHOUSE_E],
         3, 2, 80, 80, sink=1.5, stream=450.0)
    add(d, FACTORY_A, 1830, -1560, z - 1.5, rz=0, stream=450.0)
    add(d, FACTORY_B, 2070, -1740, z - 1.5, rz=90, stream=450.0)
    add(d, SPRUNK_FACTORY, 1950, -1800, z - 1.5, rz=0, stream=450.0)
    for (x, y) in [(1880, -1580), (2020, -1580), (1950, -1720)]:
        add(d, FACTORY_TANKS, x, y, z, stream=350.0)
    # Cranes + stacked cargo blocks
    add(d, TOWER_CRANES[0], 1900, -1600, z, rz=30, stream=400.0)
    add(d, TOWER_CRANES[1], 2010, -1700, z, rz=200, stream=400.0)
    for (x, y, rz) in [(1920, -1620, 0), (1980, -1680, 90), (1890, -1700, 45)]:
        add(d, CONCRETE_10, x, y, z + 1.0, rz=rz, stream=250.0)
        add(d, CONCRETE_5, x + 6, y + 4, z + 1.0, rz=rz + 20, stream=250.0)
    add(d, PETROL_A, 1820, -1720, z, rz=90, stream=300.0)
    # Perimeter mesh fence
    row(d, 1800, -1520, 2100, -1520, z + 0.5, 10, FENCE_MESH, stream=200.0)
    row(d, 1800, -1780, 2100, -1780, z + 0.5, 10, FENCE_MESH, stream=200.0)


def build_port():
    d, z = "port", GZ["port"]
    # Container cranes along the quay
    for i, m in enumerate(CONTAINER_CRANES[:3]):
        add(d, m, 2400 + i * 70, -1980, z, rz=180, stream=600.0, draw=1000.0)
    add(d, DOCK_CRANE, 2560, -1880, z, rz=270, stream=500.0)
    # Warehouses + dock wall
    grid(d, 2440, -1840, z, [WAREHOUSE_F, WAREHOUSE_G, WAREHOUSE_H],
         3, 1, 70, 45, sink=1.5, stream=450.0)
    row(d, 2350, -2020, 2650, -2020, z + 0.5, 10, DOCK_WALL, stream=300.0)
    row(d, 2350, -2005, 2650, -2005, z + 0.3, 12, BOLLARD_LIGHT, stream=200.0)
    # Ships moored east of the quay (in the water)
    add(d, CARGO_SHIP_A, 2720, -1950, 0.0, rz=90, stream=800.0, draw=1500.0)
    add(d, CARGO_SHIP_B, 2740, -2080, 0.0, rz=90, stream=800.0, draw=1500.0)
    add(d, CARGO_HULL, 2700, -2200, 0.0, rz=90, stream=800.0, draw=1500.0)
    add(d, FREIGHTER, 2850, -1850, 0.0, rz=45, stream=800.0, draw=1500.0)
    add(d, CAR_SHIP, 2860, -2050, 0.0, rz=135, stream=800.0, draw=1500.0)
    # Customs / checkpoint dressing
    add(d, SEC_BOOTH, 2380, -1800, z, rz=0, stream=250.0)
    row(d, 2360, -1815, 2420, -1815, z, 5, ROAD_BARRIER, stream=200.0)
    add(d, SIGN_STREET_A, 2500, -1820, z, rz=0, stream=250.0)


def build_lsia():
    d, z = "lsia", GZ["lsia"]
    # Hangars on the south apron (runway centre line stays clear)
    for (m, x, y, rz) in [(HANGAR_A, -420, -2060, 0), (HANGAR_B, -220, -2060, 0),
                          (HANGAR_A, 420, -2060, 180), (8247, 620, -2060, 180)]:
        add(d, m, x, y, z - 1.5, rz=rz, stream=600.0, draw=1000.0)
    # Parked aircraft + radar + security
    add(d, JUMBO_JET, 180, -2080, z, rz=90, stream=500.0)
    add(d, LEARJET, -320, -2010, z, rz=45, stream=400.0)
    add(d, PLANE_BIG, 540, -2100, z, rz=270, stream=500.0)
    add(d, RADAR_BIG, 320, -1620, z, rz=0, stream=600.0)
    add(d, RADAR_SMALL, -480, -1680, z, rz=90, stream=400.0)
    add(d, HELIPORT, -120, -2120, z, rz=0, stream=400.0)
    for (x, y) in [(60, -1980), (300, -1980)]:
        add(d, SEC_BOOTH, x, y, z, rz=180, stream=250.0)
        add(d, BAG_BELT, x + 18, y + 6, z, rz=90, stream=200.0)
    # Terminal dressing: banners, street signs, parking
    for i, m in enumerate([BANNER_A, BANNER_C, BANNER_E]):
        add(d, m, -60 + i * 40, -1960, z + 12.0, rz=180, stream=500.0)
    add(d, CARPARK_MULTI_B, 80, -2180, z - 1.5, rz=0, stream=500.0)
    add(d, SIGN_STREET_B, 0, -1940, z, rz=0, stream=250.0)


def build_sandyshores():
    d, z = "sandyshores", GZ["sandyshores"]
    # Trailer park
    grid(d, -1700, 1180, z, TRAILERS, 4, 2, 32, 38, sink=0.5, stream=300.0)
    # Desert homes + shacks
    grid(d, -1580, 1080, z, [DESERT_HOUSE_A, DESERT_HOUSE_B, DESERT_HOUSE_C, DESERT_HOUSE_D],
         2, 2, 55, 55, sink=1.0, stream=350.0)
    for (x, y, rz) in [(-1620, 1240, 30), (-1520, 1200, 200), (-1760, 1060, 120)]:
        add(d, SHACK, x, y, z, rz=rz, stream=250.0)
    # Services: general store, gas, motel
    add(d, SHOP_GENERAL, -1650, 1085, z, rz=0, stream=300.0)
    add(d, PETROL_C, -1580, 1180, z, rz=90, stream=300.0)
    add(d, MOTEL_B, -1780, 1180, z - 1.0, rz=180, stream=350.0)
    add(d, PIZZA, -1650, 1150, z, rz=270, stream=250.0)
    # Desert dressing
    scatter(d, -1650, 1150, z, 170.0, 16, [DEAD_TREE_A, DEAD_TREE_B, JOSHUA_A, JOSHUA_B, ROCK_SMALL], stream=300.0)
    scatter(d, -1650, 1150, z, 200.0, 10, [QUARRY_ROCK, ROCK_BIG], stream=300.0)


def build_chiliad():
    d = "chiliad"
    # Summit viewpoint (Z must be verified in-editor: terrain varies fast)
    z = GZ[d]
    ring(d, -2280, 2480, z + 0.5, 22.0, 12, FENCE_WOOD, stream=250.0)
    add(d, SIGN_STREET_B, -2262, 2480, z, rz=90, stream=250.0)
    add(d, SAT_DISH_SMALL, -2295, 2495, z + 2.0, rz=200, stream=300.0)
    add(d, CONCRETE_5, -2280, 2462, z, rz=0, stream=250.0)
    # Trail markers down the slopes
    for (x, y, tz) in [(-2180, 2380, 180), (-2080, 2260, 120), (-1960, 2140, 80)]:
        add(d, SIGN_STREET_A, x, y, tz, rz=45, stream=250.0)
        add(d, ROCK_BIG, x + 8, y - 6, tz, rz=random.uniform(0, 360), stream=250.0)
    scatter(d, -2150, 2350, 140.0, 260.0, 22, [PINE_A, PINE_B, PINE_C, CEDAR], stream=400.0)


def build_horizon_island():
    d, z = "h_island", 0.0
    cx, cy = -1500.0, -1550.0
    # Island landmass: modular island bases + sand/concrete aprons (in water)
    for (dx, dy) in [(0, 0), (95, 0), (-95, 0), (0, 95), (0, -95), (95, 95), (-95, -95)]:
        add(d, ISLAND_BASE, cx + dx, cy + dy, 0.0, rz=0, stream=800.0, draw=1500.0)
    add(d, PLANE_SAND, cx, cy - 150, 1.0, stream=600.0)
    add(d, PLANE_CONC, cx, cy + 150, 1.0, stream=600.0)
    ground = 4.0
    # Luxury villas + hotels + restaurants
    grid(d, cx - 60, cy + 40, ground, [MANSION, MANSION, HOUSE_SMALL], 3, 1, 55, 40, sink=1.5, stream=450.0)
    add(d, HOTEL_A, cx + 80, cy + 60, ground - 1.5, rz=180, stream=500.0)
    add(d, HOTEL_B, cx + 80, cy - 60, ground - 1.5, rz=0, stream=500.0)
    add(d, RESTAURANT_A, cx - 20, cy - 120, ground, rz=0, stream=300.0)
    add(d, RESTAURANT_B, cx + 30, cy + 130, ground, rz=90, stream=300.0)
    # Private marina: jetties into the water (south side)
    for i, x in enumerate([cx - 70, cx - 20, cx + 30, cx + 80]):
        add(d, JETTY_WOOD if i % 2 else JETTY_A, x, cy - 210, 1.0, rz=180, stream=400.0)
    add(d, DOCK_WALL, cx, cy - 165, 1.5, rz=0, stream=350.0)
    # Palms, planters, neon promenade
    ring(d, cx, cy, ground, 120.0, 18, PALM_TALL, stream=350.0)
    row(d, cx - 110, cy - 150, cx + 110, cy - 150, ground + 0.3, 12, BOLLARD_LIGHT, stream=200.0)
    row(d, cx - 110, cy + 150, cx + 110, cy + 150, ground + 0.5, 10, NEON_WHITE, stream=200.0)
    scatter(d, cx, cy, ground, 130.0, 12, [PALM_KB, PALM_KB2, PALM_PLANTER], stream=300.0)
    # Causeway east to the mainland coast (airport side): road slabs + bridge supports
    x = cx + 170
    while x < -780:
        add(d, ROAD_15x62, x, cy, 3.0, rz=90, stream=500.0)
        add(d, BRIDGE_SUPPORT, x, cy - 8, 0.0, rz=0, stream=400.0)
        add(d, BRIDGE_SUPPORT, x, cy + 8, 0.0, rz=0, stream=400.0)
        x += 62
    add(d, BRIDGE_RAMP, -770, cy, 3.0, rz=270, stream=400.0)


def build_horizon_financial():
    d, z = "h_financial", GZ["h_financial"]
    cx, cy = 2320.0, -1180.0
    # Tower cluster on the east-bank reclaimed lots
    towers = [SKYSCRAPER_BIG, SKYSCRAPER, OFFICE_D, OFFICE_A, OFFICE_E,
              OFFICE_C, OFFICE_G, OFFICE_H, OFFICE_F]
    grid(d, cx, cy, z, towers, 3, 3, 65, 65, sink=2.0, stream=900.0, draw=1500.0)
    # Rooftop helipads + dishes on the two tallest towers (verify heights in editor)
    add(d, HELIPAD, cx - 65, cy - 65, z + 95.0, stream=900.0, draw=1500.0)
    add(d, HELIPAD, cx + 65, cy + 65, z + 70.0, stream=900.0, draw=1500.0)
    add(d, SAT_DISH_SMALL, cx, cy, z + 55.0, rz=80, stream=600.0)
    # Plaza: fountains blocks, neon, palms, parking
    add(d, CONCRETE_10, cx, cy, z + 0.5, rz=0, stream=300.0)
    ring(d, cx, cy, z + 0.3, 30.0, 12, NEON_BLUE, stream=250.0)
    street_line(d, cx - 130, cy - 130, cx + 130, cy - 130, z, [PALM_TALL, STREET_TREE_A], 42.0)
    street_line(d, cx - 130, cy + 130, cx + 130, cy + 130, z, [PALM_TALL, STREET_TREE_B], 42.0)
    add(d, CARPARK_MULTI, cx - 130, cy, z - 1.5, rz=90, stream=500.0)
    add(d, PARKING_A, cx + 130, cy, z - 1.5, rz=270, stream=400.0)
    for i, m in enumerate([BANNER_A, BANNER_B, BANNER_C, BANNER_D]):
        add(d, m, cx - 45 + i * 30, cy - 95, z + 16.0, rz=0, stream=500.0)


def build_horizon_arena():
    d, z = "h_arena", GZ["h_arena"]
    cx, cy = 1600.0, -1850.0
    # Open-air bowl: bleachers on four sides facing the pitch
    for (x, y, rz) in [(cx, cy + 55, 180), (cx, cy - 55, 0), (cx - 70, cy, 90), (cx + 70, cy, 270)]:
        add(d, BLEACHER, x, y, z, rz=rz, stream=500.0)
    # Stage at the east end
    add(d, CONCRETE_10, cx + 55, cy, z + 2.0, rz=90, stream=350.0)
    add(d, GIRDER, cx + 55, cy - 18, z + 8.0, rz=0, stream=300.0)
    add(d, GIRDER, cx + 55, cy + 18, z + 8.0, rz=0, stream=300.0)
    add(d, METAL_PANEL_A, cx + 58, cy, z + 5.0, rz=270, stream=300.0)
    # Floodlights + neon ring + banners
    for (x, y) in [(cx - 85, cy - 70), (cx + 85, cy - 70), (cx - 85, cy + 70), (cx + 85, cy + 70)]:
        add(d, STADIUM_LIGHT, x, y, z, stream=400.0)
    ring(d, cx, cy, z + 0.3, 95.0, 20, NEON_RED, stream=250.0)
    for i, m in enumerate([BANNER_A, BANNER_B, BANNER_C, BANNER_D, BANNER_E, BANNER_F]):
        add(d, m, cx - 75 + i * 30, cy - 95, z + 10.0, rz=0, stream=400.0)
    # VIP entrance, fences, food carts, parking
    add(d, GATE_METAL, cx, cy - 95, z, rz=0, stream=250.0)
    row(d, cx - 110, cy + 95, cx + 110, cy + 95, z + 0.5, 8, FENCE_IRON, stream=200.0)
    add(d, HOTDOG_CART, cx - 40, cy - 80, z, rz=90, stream=200.0)
    add(d, ICE_CART, cx + 40, cy - 80, z, rz=270, stream=200.0)
    add(d, PARKING_D, cx - 160, cy, z - 1.5, rz=90, stream=450.0)
    add(d, PARKING_B, cx + 160, cy, z - 1.5, rz=270, stream=450.0)


def build_horizon_motorplex():
    d, z = "h_motorplex", GZ["h_motorplex"]
    cx, cy = -1450.0, -450.0
    # Drag strip along the abandoned runway: concrete slabs + cone-lined lanes
    for i in range(8):
        add(d, PLANE_CONC, cx - 210 + i * 60, cy, z, rz=90, stream=500.0)
    row(d, cx - 240, cy - 12, cx + 240, cy - 12, z + 0.3, 25, TRAFFIC_CONE, stream=200.0)
    row(d, cx - 240, cy + 12, cx + 240, cy + 12, z + 0.3, 25, TRAFFIC_CONE, stream=200.0)
    # Drift ring
    ring(d, cx + 120, cy + 130, z + 0.3, 38.0, 24, TRAFFIC_CONE, stream=250.0)
    add(d, SKATE_TRACK, cx + 120, cy + 130, z, rz=0, stream=400.0)
    # Grandstands, garages, fuel, motel
    for (x, y, rz) in [(cx - 60, cy - 55, 0), (cx + 40, cy - 55, 0), (cx + 120, cy + 185, 180)]:
        add(d, BLEACHER, x, y, z, rz=rz, stream=450.0)
    grid(d, cx - 160, cy + 90, z, [GARAGE], 4, 1, 30, 25, sink=1.0, stream=350.0)
    for i in range(4):
        add(d, GARAGE_CANOPY, cx - 160 + i * 30, cy + 72, z, rz=0, stream=250.0)
    add(d, PETROL_B, cx + 210, cy - 70, z, rz=180, stream=350.0)
    add(d, MOTEL_A, cx + 240, cy + 90, z - 1.0, rz=270, stream=400.0)
    add(d, SIGN_STREET_A, cx - 240, cy + 30, z, rz=90, stream=250.0)
    row(d, cx - 200, cy - 30, cx + 200, cy - 30, z, 12, ROAD_BARRIER, stream=200.0)
    scatter(d, cx, cy, z, 220.0, 10, [ROCK_SMALL, JOSHUA_B], stream=300.0)


def build_horizon_resort():
    d, z = "h_resort", GZ["h_resort"]
    # Hotel row facing the water
    grid(d, 350, -2140, z, [HOTEL_A, HOTEL_B, HOTEL_C, HOTEL_D], 4, 1, 60, 40, sink=1.5, stream=500.0)
    add(d, RESTAURANT_A, 250, -2090, z, rz=0, stream=300.0)
    add(d, BURGER2, 450, -2090, z, rz=180, stream=300.0)
    add(d, PIZZA, 350, -2190, z, rz=90, stream=250.0)
    # Main pier into the sea + jetty
    add(d, PIER_MAIN, 350, -2280, z - 1.0, rz=180, stream=500.0)
    add(d, JETTY_WOOD, 270, -2240, z - 0.5, rz=180, stream=300.0)
    # Promenade: palms, neon, planters, beach balls
    street_line(d, 200, -2180, 520, -2180, z, [PALM_COCO, PALM_TALL], 36.0)
    row(d, 210, -2210, 510, -2210, z + 0.5, 12, NEON_YELLOW, stream=200.0)
    row(d, 220, -2150, 500, -2150, z, 9, PALM_PLANTER, stream=200.0)
    scatter(d, 350, -2240, z, 110.0, 10, [BEACH_BALL, PALM_SHORT], stream=200.0)
    add(d, PARKING_C, 540, -2120, z - 1.5, rz=90, stream=350.0)


def build_horizon_metro():
    d, z = "h_metro", GZ["h_metro"]
    # Surface station entrances (underground network is gamemode logic)
    stations = [(1500.0, -1400.0, 0), (-100.0, -1380.0, 90), (200.0, -1760.0, 180), (2320.0, -1180.0, 270)]
    for (x, y, rz) in stations:
        add(d, CONCRETE_5, x, y, z + 1.0, rz=rz, stream=300.0)
        add(d, GIRDER, x, y, z + 4.0, rz=rz, stream=250.0)
        add(d, SIGN_STREET_A, x + 8, y, z, rz=rz, stream=250.0)
        add(d, NEON_GREEN, x - 6, y, z + 2.5, rz=rz, stream=200.0)
        for i in range(4):
            add(d, BOLLARD_LIGHT, x - 9 + i * 6, y + 7, z + 0.3, stream=150.0)
    # Rail dressing near the downtown station
    add(d, 5396, 1560, -1420, z, rz=0, stream=400.0)   # laeRailBrijBlok
    add(d, 4819, 1700, -1420, z, rz=90, stream=400.0)  # TRNTRK5_LAS


def build_horizon_tech():
    d, z = "h_tech", GZ["h_tech"]
    cx, cy = -1020.0, -680.0
    # Research campus offices + data centres on the golf-club land
    grid(d, cx, cy + 30, z, [OFFICE_B, OFFICE_D, OFFICE_E, OFFICE_A], 2, 2, 70, 60, sink=1.5, stream=450.0)
    grid(d, cx + 90, cy - 80, z, [WAREHOUSE_A, WAREHOUSE_D, WAREHOUSE_C], 3, 1, 55, 40, sink=1.5, stream=400.0)
    add(d, SAT_DISH_SMALL, cx - 35, cy + 60, z + 22.0, rz=30, stream=300.0)
    add(d, SAT_DISH_SMALL, cx + 35, cy + 60, z + 22.0, rz=300, stream=300.0)
    # Landscaped rows + perimeter fence + parking
    street_line(d, cx - 150, cy - 40, cx + 150, cy - 40, z, [STREET_TREE_A, STREET_TREE_C], 38.0)
    street_line(d, cx - 150, cy + 110, cx + 150, cy + 110, z, [STREET_TREE_B, PALM_STAND], 38.0)
    row(d, cx - 170, cy - 130, cx + 170, cy - 130, z + 0.5, 12, FENCE_PANEL, stream=200.0)
    add(d, PARKING_B, cx - 140, cy - 90, z - 1.5, rz=0, stream=350.0)
    add(d, GATE_METAL, cx, cy - 130, z, rz=0, stream=200.0)
    scatter(d, cx, cy, z, 150.0, 12, [GRASS_CLUMP, STREET_TREE_C], stream=250.0)


def build_horizon_wildlands():
    d = "h_wildlands"
    # Shady Creek forest camps (terrain Z varies: verify in editor)
    camps = [(-1700.0, 1700.0, 60.0), (-1250.0, 2050.0, 55.0), (-1950.0, 1350.0, 70.0)]
    for (x, y, z) in camps:
        add(d, LOGHUT_A, x, y, z, rz=random.uniform(0, 360), stream=350.0)
        add(d, LOGHUT_B, x + 22, y + 14, z, rz=random.uniform(0, 360), stream=350.0)
        add(d, SIGN_STREET_B, x - 10, y - 8, z, rz=45, stream=200.0)
        scatter(d, x, y, z, 90.0, 14, [PINE_A, PINE_B, PINE_C, CEDAR, GRASS_CLUMP], stream=400.0)
    # Sherman Dam dressing
    dz = 90.0
    for i in range(5):
        add(d, CONCRETE_10, -1080 + i * 22, 2280, dz, rz=0, stream=400.0)
    add(d, DAM_CRANE_A, -1040, 2260, dz, rz=120, stream=400.0)
    add(d, DAM_CRANE_B, -1010, 2300, dz, rz=300, stream=400.0)
    # Quarry corner
    add(d, QUARRY_CRANE, -900, 1900, 60.0, rz=60, stream=400.0)
    scatter(d, -900, 1900, 60.0, 80.0, 12, [QUARRY_ROCK, ROCK_BIG, ROCK_SMALL], stream=300.0)


BUILDERS = {
    "downtown": build_downtown,
    "vinewood": build_vinewood,
    "vespucci": build_vespucci,
    "richman": build_richman,
    "rockford": build_rockford,
    "lamesa": build_lamesa,
    "port": build_port,
    "lsia": build_lsia,
    "sandyshores": build_sandyshores,
    "chiliad": build_chiliad,
    "h_island": build_horizon_island,
    "h_financial": build_horizon_financial,
    "h_arena": build_horizon_arena,
    "h_motorplex": build_horizon_motorplex,
    "h_resort": build_horizon_resort,
    "h_metro": build_horizon_metro,
    "h_tech": build_horizon_tech,
    "h_wildlands": build_horizon_wildlands,
}

FUNC_OF = {d[0]: d[1] for d in DISTRICTS}
NAME_OF = {d[0]: d[2] for d in DISTRICTS}


def fnum(v):
    return f"{v:.2f}"


def pawn_header(title):
    return (f"// Horizon RP — {title}\n"
            f"// Generated by horizon-map/tools/build_horizon_map.py — do not edit by hand.\n"
            f"// Regenerate: python3 horizon-map/tools/build_horizon_map.py\n")


def write_map_inc():
    lines = [pawn_header("Los Santos Next Generation world (dynamic objects)")]
    lines.append("#if defined _horizon_map_included\n #endinput\n#endif\n"
                 "#define _horizon_map_included\n")
    lines.append("// Requires: streamer plugin (CreateDynamicObject). See server/server.cfg.example\n")
    lines.append("stock Horizon_BuildMap()\n{\n    new count = 0;\n")
    for key, *_ in DISTRICTS:
        lines.append(f"    count += Horizon_Build{FUNC_OF[key]}();")
    lines.append('    printf("[Horizon RP] Map objects created: %d", count);')
    lines.append("    return count;\n}\n")
    for key, *_ in DISTRICTS:
        fn = FUNC_OF[key]
        lines.append(f"// ---- {NAME_OF[key]} ----")
        lines.append(f"stock Horizon_Build{fn}()\n{{\n    new c = 0;\n")
        for (dk, model, x, y, z, rx, ry, rz, stream, draw) in objects:
            if dk != key:
                continue
            lines.append(
                f"    CreateDynamicObject({model}, {fnum(x)}, {fnum(y)}, {fnum(z)}, "
                f"{fnum(rx)}, {fnum(ry)}, {fnum(rz)}, -1, -1, -1, {fnum(stream)}, {fnum(draw)}); c++;")
        lines.append("    return c;\n}\n")
    path = os.path.join(GAMEMODE_DIR, "horizon_map.inc")
    with open(path, "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines))
    return path


def write_zones_inc():
    lines = [pawn_header("district areas (streamer)")]
    lines.append("#if defined _horizon_zones_included\n #endinput\n#endif\n"
                 "#define _horizon_zones_included\n")
    lines.append("// Area globals, assigned in Horizon_CreateZones().\n")
    for key, *_ in DISTRICTS:
        lines.append(f"new g_HorizonArea_{FUNC_OF[key]};")
    lines.append("\nstock Horizon_CreateZones()\n{")
    for (key, _fn, name, cx, cy, _z, radius) in DISTRICTS:
        fn = FUNC_OF[key]
        lines.append(f"    g_HorizonArea_{fn} = CreateDynamicCircle({fnum(cx)}, {fnum(cy)}, {fnum(radius)}, -1, -1, -1);")
    lines.append("    return 1;\n}\n")
    lines.append("stock Horizon_ZoneName(areaid)\n{\n    static buf[64];\n    switch (areaid)\n    {")
    for (key, _fn, name, *_rest) in DISTRICTS:
        fn = FUNC_OF[key]
        lines.append(f'        case g_HorizonArea_{fn}: format(buf, sizeof buf, "{name}");')
    lines.append("        default: buf[0] = EOS;\n    }\n    return buf;\n}\n")
    path = os.path.join(GAMEMODE_DIR, "horizon_zones.inc")
    with open(path, "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines))
    return path


def write_manifest():
    data = {
        "pack": "HORIZON RP — LOS SANTOS NEXT GENERATION WORLD",
        "version": 1,
        "engine_target": "GTA San Andreas / SA-MP (Android client in repo root) + open.mp",
        "streamer_required": True,
        "total_objects": len(objects),
        "districts": [
            {
                "key": key, "name": name, "pawn_function": f"Horizon_Build{FUNC_OF[key]}",
                "center": [cx, cy], "ground_z_approx": gz, "radius": radius,
                "objects": district_counts.get(key, 0),
            }
            for (key, _fn, name, cx, cy, gz, radius) in DISTRICTS
        ],
        "spawns": [
            {"name": n, "position": [x, y, z], "angle": a} for (n, x, y, z, a) in SPAWNS
        ],
        "notes": [
            "Ground Z values are approximations: verify every district once in a map editor before shipping.",
            "Stock GTA SA/SA-MP model IDs only (verified). Custom DFF/TXD pack is a separate step — see docs/BUILD_DFF_TXD.md.",
            "Chiliad summit and Wildlands camp Z values vary with terrain and need the most editor checking.",
        ],
    }
    path = os.path.join(SERVER_DIR, "map_manifest.json")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(data, fh, indent=2, ensure_ascii=False)
        fh.write("\n")
    return path


def main():
    for key, fn in BUILDERS.items():
        fn()
    os.makedirs(GAMEMODE_DIR, exist_ok=True)
    os.makedirs(SERVER_DIR, exist_ok=True)
    p1 = write_map_inc()
    p2 = write_zones_inc()
    p3 = write_manifest()
    print(f"objects total : {len(objects)}")
    for key, *_ in DISTRICTS:
        print(f"  {NAME_OF[key]:42s} {district_counts.get(key, 0):4d}")
    print("wrote:", p1)
    print("wrote:", p2)
    print("wrote:", p3)
    return 0


if __name__ == "__main__":
    sys.exit(main())
