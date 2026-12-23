package com.samp.mobile.launcher.config;

/**
 * HORIZON RP — LOS SANTOS NEXT GENERATION WORLD launcher configuration.
 *
 * Single source of truth for everything player-facing in the launcher:
 * server name, built-in server address, update channel and community
 * links. The map itself is server-side (see horizon-map/); this client
 * only connects to the Horizon RP server, whose gamemode streams the
 * Horizon world (Downtown, Vinewood, Vespucci, Horizon Island, ...).
 */
public final class HorizonConfig {

    private HorizonConfig() {
    }

    /** Display name shown in the launcher and server list. */
    public static final String SERVER_NAME = "HORIZON RP — LOS SANTOS NEXT GENERATION WORLD";

    /** Short name used in dialogs and notifications. */
    public static final String SERVER_SHORT_NAME = "Horizon RP";

    /** Built-in Horizon RP server (added to favourites on first launch). */
    public static final String SERVER_IP = "142.132.203.47";
    public static final int SERVER_PORT = 21299;

    /** Game-data update channel (client_config.json + files/). */
    public static final String UPDATE_BASE_URL = "https://samp-mobile.shop";
    public static final String CLIENT_CONFIG_URL = UPDATE_BASE_URL + "/client_config.json";
    public static final String HOSTED_SERVERS_URL = UPDATE_BASE_URL + "/hosted.json";
    public static final String FILES_BASE_URL = UPDATE_BASE_URL + "/files/";

    /** Community links (Home screen buttons). */
    public static final String YOUTUBE_URL = "https://bit.ly/x1y2z_yt";
    public static final String DISCORD_URL = "https://discord.gg/jvKM7HR3Dc";
    public static final String WEBSITE_URL = "https://samp-mobile.shop";
}
