#!/usr/bin/env python3
"""
Horizon RP — render map images FROM the generated map data itself.

Unlike AI-generated concept art, every dot/footprint in these images is
plotted from the exact CreateDynamicObject(x, y, z, ...) coordinates in
gamemode/horizon_map.inc, grouped by the district functions
(Horizon_Build<District>). If you regenerate the map, rerun this script
and the images stay 1:1 with the world the server streams.

Outputs (horizon-map/images/):
  01-world-overview.png   Whole Horizon world, all 976 objects, numbered districts
  02-districts-index.png  Legend / index: every district, centre, radius, object count
  03-06-*.png             Per-district zoom maps (objects + zone circle + centre)
  07-elevation-profile.png Side elevation (X vs Z) showing terrain/building heights
  08-density-heatmap.png  Object density heatmap over the world bounds

Usage:
    python3 horizon-map/tools/render_map_images.py
"""

import json
import math
import os
import re

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.collections import PatchCollection
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAP_INC = os.path.join(ROOT, "gamemode", "horizon_map.inc")
MANIFEST = os.path.join(ROOT, "server", "map_manifest.json")
OUT_DIR = os.path.join(ROOT, "images")
os.makedirs(OUT_DIR, exist_ok=True)

# ---------------------------------------------------------------- parsing --
FUNC_RE = re.compile(r"stock\s+(Horizon_Build\w+)\s*\(")
OBJ_RE = re.compile(
    r"CreateDynamicObject\(\s*(-?\d+),\s*(-?[\d.]+),\s*(-?[\d.]+),\s*(-?[\d.]+),"
    r"\s*(-?[\d.]+),\s*(-?[\d.]+),\s*(-?[\d.]+)")

def parse_objects():
    """Return list of dicts: district_func, model, x, y, z, rx, ry, rz."""
    text = open(MAP_INC, encoding="utf-8").read()
    # split by district builder functions, keeping the header with Horizon_BuildMap
    parts = FUNC_RE.split(text)
    # parts[0] = header, then (funcname, body) pairs
    objects = []
    for i in range(1, len(parts), 2):
        func = parts[i]
        body = parts[i + 1] if i + 1 < len(parts) else ""
        if func == "Horizon_BuildMap":
            continue
        for m in OBJ_RE.finditer(body):
            model, x, y, z, rx, ry, rz = m.groups()
            objects.append({
                "func": func, "model": int(model),
                "x": float(x), "y": float(y), "z": float(z),
                "rx": float(rx), "ry": float(ry), "rz": float(rz),
            })
    return objects

def load_districts(objects):
    man = json.load(open(MANIFEST, encoding="utf-8"))
    by_func = {}
    for d in man["districts"]:
        by_func[d["pawn_function"]] = d
    # attach objects + actual bbox per district
    for d in man["districts"]:
        objs = [o for o in objects if o["func"] == d["pawn_function"]]
        d["objs"] = objs
        if objs:
            d["bbox"] = (min(o["x"] for o in objs), max(o["x"] for o in objs),
                         min(o["y"] for o in objs), max(o["y"] for o in objs))
        else:
            d["bbox"] = None
    return man, by_func

# ---------------------------------------------------------------- style --
BG = "#0b1020"
LAND = "#16203a"
WATER = "#0d2b45"
GRID = "#22315c"
TEXT = "#e8edf7"
MUTED = "#9fb0d0"
ACCENT = "#ffb35c"
DISTRICT_COLORS = [
    "#ff6b5e", "#ffb35c", "#ffd166", "#7ee081", "#4dd0a6", "#38bdf8",
    "#60a5fa", "#a78bfa", "#f472b6", "#fb7185", "#34d399", "#2dd4bf",
    "#facc15", "#fb923c", "#e879f9", "#22d3ee", "#818cf8", "#a3e635",
]

plt.rcParams.update({
    "figure.facecolor": BG, "axes.facecolor": LAND,
    "savefig.facecolor": BG, "text.color": TEXT,
    "axes.edgecolor": GRID, "axes.labelcolor": TEXT,
    "xtick.color": MUTED, "ytick.color": MUTED,
    "font.family": "DejaVu Sans",
})

def style_ax(ax, title, subtitle=None):
    ax.set_facecolor(LAND)
    ax.grid(True, color=GRID, linewidth=0.6, alpha=0.7)
    ax.set_axisbelow(True)
    for spine in ax.spines.values():
        spine.set_color(GRID)
    ax.set_title(title, color=TEXT, fontsize=15, fontweight="bold", loc="left", pad=30)
    if subtitle:
        ax.text(0.0, 1.015, subtitle, transform=ax.transAxes,
                color=MUTED, fontsize=9.5, va="bottom")

def draw_san_andreas_land(ax):
    """Stylised San Andreas landmass outline (the physical ground Horizon
    is built on). Coordinates approximate the SA map bounds the pack uses:
    X -3000..3000, Y -3000..3000, coast near the pack's edge districts."""
    # Simplified coast polygon (south-west LS coast -> east desert -> north)
    coast = np.array([
        [-3000, -3000], [2900, -3000], [3000, -1400], [2750, -300],
        [3000, 900], [2300, 1900], [1500, 3000], [-500, 3000],
        [-1800, 2600], [-3000, 1800], [-3000, -3000],
    ])
    ax.add_patch(patches.Polygon(coast, closed=True, facecolor="#1a2745",
                                 edgecolor="#33477d", linewidth=1.2, zorder=0))
    # ocean label zones
    ax.text(-1500, -2750, "Pacific Ocean", color="#3d6ea5", fontsize=10, style="italic")
    ax.text(-2700, 1200, "Pacific Ocean", color="#3d6ea5", fontsize=10, style="italic", rotation=90)

def scatter_objects(ax, objs, color, s=14, alpha=0.9, zorder=3):
    if not objs:
        return
    xs = [o["x"] for o in objs]; ys = [o["y"] for o in objs]
    ax.scatter(xs, ys, s=s, c=color, alpha=alpha, edgecolors="#0b1020",
               linewidths=0.4, zorder=zorder)

def footprint_patches(objs, color, size=26.0, alpha=0.55):
    """Oriented squares approximating each object's ground footprint,
    rotated by its rz — so rows/grids/rings read as in-game."""
    patches_list = []
    for o in objs:
        half = size / 2.0
        sq = patches.Rectangle((-half, -half), size, size)
        # rotate by rz degrees around object centre (screen coords: x east, y north)
        t = math.radians(o["rz"])
        cos_t, sin_t = math.cos(t), math.sin(t)
        corners = []
        for cx, cy in [(-half, -half), (half, -half), (half, half), (-half, half)]:
            rx = cx * cos_t - cy * sin_t + o["x"]
            ry = cx * sin_t + cy * cos_t + o["y"]
            corners.append((rx, ry))
        patches_list.append(patches.Polygon(corners, closed=True,
                                            facecolor=color, edgecolor="none", alpha=alpha))
    return patches_list

# ---------------------------------------------------------------- figures --
def fig_overview(man, objects):
    fig, ax = plt.subplots(figsize=(16, 13), dpi=170)
    draw_san_andreas_land(ax)
    xs = [o["x"] for o in objects]; ys = [o["y"] for o in objects]
    ax.set_xlim(min(xs) - 450, max(xs) + 450)
    ax.set_ylim(min(ys) - 450, max(ys) + 450)
    ax.set_aspect("equal")
    for idx, d in enumerate(man["districts"]):
        color = DISTRICT_COLORS[idx % len(DISTRICT_COLORS)]
        # zone circle (streamer area radius from manifest)
        cx, cy = d["center"]; r = d["radius"]
        ax.add_patch(patches.Circle((cx, cy), r, fill=False, edgecolor=color,
                                    linewidth=1.4, alpha=0.85, zorder=4))
        # footprints + points
        for p in footprint_patches(d["objs"], color, size=30.0, alpha=0.5):
            ax.add_patch(p)
        scatter_objects(ax, d["objs"], color, s=16, zorder=5)
        # numbered label at centre
        ax.scatter([cx], [cy], s=260, c=color, edgecolors="#0b1020", linewidths=1.2, zorder=7)
        ax.text(cx, cy, str(idx + 1), color="#0b1020", fontsize=11,
                fontweight="bold", ha="center", va="center", zorder=8)
        ax.text(cx, cy + r + 90, d["name"], color=TEXT, fontsize=10.5,
                fontweight="bold", ha="center", va="bottom", zorder=8,
                bbox=dict(boxstyle="round,pad=0.25", facecolor="#0b1020", alpha=0.75, edgecolor="none"))
    # spawn markers
    for s in man.get("spawns", []):
        sx, sy = s["position"][0], s["position"][1]
        ax.plot(sx, sy, marker="*", markersize=13, markerfacecolor="white",
                markeredgecolor="#0b1020", markeredgewidth=0.8, zorder=9)
    ax.set_xlabel("World X (San Andreas units)")
    ax.set_ylabel("World Y (north = up)")
    style_ax(ax, "HORIZON RP — LOS SANTOS NEXT GENERATION WORLD · World Overview",
             f"Every dot = one CreateDynamicObject from horizon_map.inc · {len(objects)} objects · "
             f"18 districts · numbers match the index · ★ = spawn points")
    fig.tight_layout()
    out = os.path.join(OUT_DIR, "01-world-overview.png")
    fig.savefig(out); plt.close(fig)
    print("wrote", out)

def fig_index(man, objects):
    fig, ax = plt.subplots(figsize=(14, 9), dpi=170)
    ax.axis("off")
    ax.set_facecolor(BG)
    fig.patch.set_facecolor(BG)
    ax.text(0.02, 0.97, "Horizon RP — District Index", color=TEXT, fontsize=20,
            fontweight="bold", va="top")
    ax.text(0.02, 0.925, f"{len(objects)} dynamic objects · 18 districts · "
            "centres/radii/counts straight from server/map_manifest.json",
            color=MUTED, fontsize=11, va="top")
    # table-like rows
    y = 0.86
    row_h = 0.048
    ax.text(0.03, y, "#", color=ACCENT, fontsize=11, fontweight="bold")
    ax.text(0.07, y, "District", color=ACCENT, fontsize=11, fontweight="bold")
    ax.text(0.52, y, "Centre (X, Y)", color=ACCENT, fontsize=11, fontweight="bold")
    ax.text(0.70, y, "Radius", color=ACCENT, fontsize=11, fontweight="bold")
    ax.text(0.82, y, "Ground Z", color=ACCENT, fontsize=11, fontweight="bold")
    ax.text(0.93, y, "Objects", color=ACCENT, fontsize=11, fontweight="bold", ha="right")
    y -= row_h
    for idx, d in enumerate(man["districts"]):
        color = DISTRICT_COLORS[idx % len(DISTRICT_COLORS)]
        ax.add_patch(patches.Rectangle((0.015, y - 0.012), 0.97, row_h - 0.006,
                                       facecolor="#131d36", edgecolor="none"))
        ax.text(0.03, y + 0.012, str(idx + 1), color="#0b1020", fontsize=11,
                fontweight="bold", va="center",
                bbox=dict(boxstyle="circle,pad=0.35", facecolor=color, edgecolor="none"))
        ax.text(0.07, y + 0.012, d["name"], color=TEXT, fontsize=11.5, va="center")
        ax.text(0.52, y + 0.012, f"({d['center'][0]:.0f}, {d['center'][1]:.0f})",
                color=MUTED, fontsize=11, va="center")
        ax.text(0.70, y + 0.012, f"{d['radius']:.0f}m", color=MUTED, fontsize=11, va="center")
        ax.text(0.82, y + 0.012, f"{d['ground_z_approx']:.0f}", color=MUTED, fontsize=11, va="center")
        ax.text(0.965, y + 0.012, str(len(d["objs"])), color=TEXT, fontsize=11.5,
                fontweight="bold", va="center", ha="right")
        y -= row_h
    ax.text(0.02, y - 0.01,
            "Spawns: LSIA (120,-1950) · Downtown (1560,-1300) · Vespucci (430,-2000) · "
            "Horizon Island Marina (-1500,-1550)\nHorizon Motorplex (-1450,-450) · Port (2480,-1900) · "
            "Sandy Shores (-1650,1150) · Chiliad Viewpoint (-2280,2480)",
            color=MUTED, fontsize=10, va="top")
    out = os.path.join(OUT_DIR, "02-districts-index.png")
    fig.savefig(out); plt.close(fig)
    print("wrote", out)

# districts shown as individual zoom sheets (the flagship areas first)
ZOOM_KEYS = ["downtown", "h_island", "h_motorplex", "vinewood", "vespucci", "lsia", "port", "h_arena"]

def fig_district_zoom(man, d, idx):
    color = DISTRICT_COLORS[idx % len(DISTRICT_COLORS)]
    objs = d["objs"]
    cx, cy = d["center"]; r = d["radius"]
    fig, ax = plt.subplots(figsize=(12, 10), dpi=170)
    draw_san_andreas_land(ax)
    pad = r * 0.25 + 60
    ax.set_xlim(cx - r - pad, cx + r + pad)
    ax.set_ylim(cy - r - pad, cy + r + pad)
    ax.set_aspect("equal")
    ax.add_patch(patches.Circle((cx, cy), r, fill=False, edgecolor=color, linewidth=2, zorder=4))
    ax.add_patch(patches.Circle((cx, cy), r, facecolor=color, alpha=0.06, edgecolor="none", zorder=1))
    for p in footprint_patches(objs, color, size=34.0, alpha=0.6):
        ax.add_patch(p)
    scatter_objects(ax, objs, color, s=30, zorder=5)
    ax.plot(cx, cy, marker="+", markersize=18, markeredgewidth=2.5, color="white", zorder=8)
    ax.text(cx, cy, "  centre", color="white", fontsize=10, va="bottom", zorder=8)
    # label tallest few objects (highest Z) with model id
    top = sorted(objs, key=lambda o: o["z"], reverse=True)[:5]
    for o in top:
        ax.annotate(f"#{o['model']}\n{o['z']:.0f}m", (o["x"], o["y"]),
                    textcoords="offset points", xytext=(8, 8), fontsize=8.5, color=TEXT,
                    bbox=dict(boxstyle="round,pad=0.2", facecolor="#0b1020", alpha=0.8, edgecolor="none"),
                    arrowprops=dict(arrowstyle="-", color=color, lw=1), zorder=9)
    ax.set_xlabel("World X"); ax.set_ylabel("World Y")
    style_ax(ax, f"{idx+1}. {d['name']} — district map (from horizon_map.inc)",
             f"{len(objs)} objects · centre ({cx:.0f}, {cy:.0f}) · zone radius {r:.0f}m · "
             f"ground Z ≈ {d['ground_z_approx']:.0f} · squares rotated by each object's rz · labels = tallest objects")
    fig.tight_layout()
    safe = re.sub(r"[^a-z0-9]+", "-", d["name"].lower()).strip("-")
    out = os.path.join(OUT_DIR, f"district-{idx+1:02d}-{safe}.png")
    fig.savefig(out); plt.close(fig)
    print("wrote", out)
    return out

def fig_elevation(man, objects):
    fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(16, 10), dpi=170, sharex=False)
    # X vs Z coloured by district
    for idx, d in enumerate(man["districts"]):
        color = DISTRICT_COLORS[idx % len(DISTRICT_COLORS)]
        objs = d["objs"]
        ax1.scatter([o["x"] for o in objs], [o["z"] for o in objs], s=18, c=color,
                    alpha=0.85, edgecolors="#0b1020", linewidths=0.4, label=d["name"])
    ax1.set_xlabel("World X"); ax1.set_ylabel("Object Z (height)")
    style_ax(ax1, "Side elevation — X vs Z (all districts)",
             "Each dot is one object at its real (x, z). Tall clusters = skyscrapers/towers; Chiliad/Wildlands ride high terrain.")
    ax1.legend(ncol=3, fontsize=8.5, frameon=True, facecolor="#0b1020", edgecolor=GRID, labelcolor=TEXT)
    # Y vs Z
    for idx, d in enumerate(man["districts"]):
        color = DISTRICT_COLORS[idx % len(DISTRICT_COLORS)]
        objs = d["objs"]
        ax2.scatter([o["y"] for o in objs], [o["z"] for o in objs], s=18, c=color,
                    alpha=0.85, edgecolors="#0b1020", linewidths=0.4)
    ax2.set_xlabel("World Y (south → north)"); ax2.set_ylabel("Object Z (height)")
    style_ax(ax2, "Side elevation — Y vs Z",
             "North (top of the overview map) is to the right. Sandy Shores / Chiliad / Wildlands sit high in the north.")
    fig.tight_layout()
    out = os.path.join(OUT_DIR, "07-elevation-profile.png")
    fig.savefig(out); plt.close(fig)
    print("wrote", out)

def fig_heatmap(man, objects):
    xs = np.array([o["x"] for o in objects]); ys = np.array([o["y"] for o in objects])
    fig, ax = plt.subplots(figsize=(14, 11), dpi=170)
    draw_san_andreas_land(ax)
    H, xe, ye = np.histogram2d(xs, ys, bins=52)
    im = ax.imshow(H.T, origin="lower", extent=[xe[0], xe[-1], ye[0], ye[-1]],
                   cmap="inferno", alpha=0.85, aspect="equal", zorder=2)
    ax.scatter(xs, ys, s=8, c="white", alpha=0.5, zorder=3)
    for idx, d in enumerate(man["districts"]):
        cx, cy = d["center"]
        ax.text(cx, cy, str(idx + 1), color="white", fontsize=10, fontweight="bold",
                ha="center", va="center", zorder=6,
                bbox=dict(boxstyle="circle,pad=0.3", facecolor="#0b1020", alpha=0.8, edgecolor="none"))
    ax.set_xlabel("World X"); ax.set_ylabel("World Y")
    style_ax(ax, "Object density heatmap — where the Horizon world is built",
             "Bright = many objects per cell (Downtown, Motorplex, Island). Numbers match the index/overview.")
    cb = fig.colorbar(im, ax=ax, shrink=0.85)
    cb.set_label("objects per cell", color=TEXT)
    cb.ax.tick_params(colors=MUTED)
    fig.tight_layout()
    out = os.path.join(OUT_DIR, "08-density-heatmap.png")
    fig.savefig(out); plt.close(fig)
    print("wrote", out)

def main():
    objects = parse_objects()
    man, _ = load_districts(objects)
    total = sum(len(d["objs"]) for d in man["districts"])
    print(f"parsed {len(objects)} objects; districts sum {total}")
    assert len(objects) == 976, len(objects)
    assert total == 976, total
    fig_overview(man, objects)
    fig_index(man, objects)
    by_key = {d["key"]: (i, d) for i, d in enumerate(man["districts"])}
    for key in ZOOM_KEYS:
        idx, d = by_key[key]
        fig_district_zoom(man, d, idx)
    fig_elevation(man, objects)
    fig_heatmap(man, objects)
    print("done ->", OUT_DIR)
    for f in sorted(os.listdir(OUT_DIR)):
        print(" ", f, os.path.getsize(os.path.join(OUT_DIR, f)))

if __name__ == "__main__":
    main()
