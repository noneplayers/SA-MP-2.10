// HORIZON RP — LOS SANTOS NEXT GENERATION WORLD
// Minimal gamemode template that loads the Horizon map pack.
//
// Requirements:
//   * streamer plugin (incognito/samp-streamer-plugin) -> streamer.inc + streamer.so/.dll
//   * Compile with pawncc (open.mp / SA-MP) and point server.cfg `gamemode` at this file.
//
// The map itself lives in horizon_map.inc (generated). District name
// announcements live in horizon_zones.inc (generated). Spawn points are in
// server/map_manifest.json — extend them here as your RP systems grow
// (police, hospitals, dealerships, ... see docs/RP_LOCATIONS.md).

#define FILTERSCRIPT

#include <a_samp>
#include <streamer>

#include "horizon_map.inc"
#include "horizon_zones.inc"

#if defined FILTERSCRIPT

public OnFilterScriptInit()
{
    print("----------------------------------");
    print(" HORIZON RP — LOS SANTOS NEXT GENERATION WORLD");
    print(" Loading Horizon world map...");
    print("----------------------------------");

    Horizon_BuildMap();
    Horizon_CreateZones();

    // Weather / world time defaults for the sunset Horizon identity.
    SetWeather(2);
    SetWorldTime(19);

    return 1;
}

public OnFilterScriptExit()
{
    return 1;
}

#endif

public OnPlayerConnect(playerid)
{
    // Default spawn: Los Santos International Airport (see map_manifest.json).
    SetSpawnInfo(playerid, 0, 0, 120.0, -1950.0, 12.0, 90.0, 0, 0, 0, 0, 0, 0);
    return 1;
}

public OnPlayerSpawn(playerid)
{
    SendClientMessage(playerid, 0xFFD9A0AA, "Welcome to HORIZON RP — LOS SANTOS NEXT GENERATION WORLD");
    return 1;
}

public OnPlayerEnterDynamicArea(playerid, areaid)
{
    new zone[64];
    zone = Horizon_ZoneName(areaid);
    if (zone[0] != EOS)
    {
        new msg[96];
        format(msg, sizeof msg, "~w~%s", zone);
        GameTextForPlayer(playerid, msg, 3000, 4);
    }
    return 1;
}
