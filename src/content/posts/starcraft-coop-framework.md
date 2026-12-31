---
title: "Bigger Maps and Lua Scripting for the Original StarCraft"
description: "How I built a StarCraft modding toolkit for 512 × 512 maps, scripted missions and two-player campaigns."
date: 2026-12-29
updated: 2026-12-31
tags: [starcraft, gaming, software]
draft: false
project: "https://github.com/daltschu22/StarCraftModFramework"
image: "images/starcraft/four-rivers-512.png"
imageAlt: "A Terran Command Center and four SCVs beside blue minerals on Four Rivers, with 28 resource sites visible on the minimap."
imageWidth: 1074
imageHeight: 636
---

See the little white rectangle on the minimap? That's how much of
*Four Rivers* fits on my screen. Each of those 28 blue dots is a place
you can put a base, complete with eight mineral patches and a geyser.

I wanted to make my own campaigns for the original StarCraft and play
them with a friend. That meant having room to build a map this big,
a scripting language for writing the rules and a way to carry our
decisions from one mission to the next.

There are two parts to [StarCraft Mod Framework](https://github.com/daltschu22/StarCraftModFramework).
I wrote a Windows launcher that runs mods in your own copy of
StarCraft or Brood War. The Map Kit lets you build them with existing
maps, Lua scripts and your own artwork and sound.

## How big is a StarCraft map?

StarCraft normally tops out at 256 × 256 tiles. *Four Rivers* is
512 × 512. That's four times the area, all on one continuous map. You can
select your army, right-click the opposite corner of the map and watch
it make the trip. On maps set up for [melee](https://github.com/daltschu22/StarCraftModFramework/blob/main/investigation/large-maps/CLIENT.md#native-melee)
you can play against up to seven computers, or bring a friend and take
on up to six together.

That little white rectangle gets a lot bigger if you turn on
[extended zoom](https://github.com/daltschu22/StarCraftModFramework/blob/main/PLAY.md#camera-controls)
and scroll out. At 50% you can see twice as far in each direction. The
fog of war stays put and your friend can keep playing at normal zoom.

One limit on map size is the shape of the shoreline. StarCraft divides
the terrain into regions to figure out where units can go. It has room
for 5,000 of them. One of my [test maps with 49 lakes](https://github.com/daltschu22/StarCraftModFramework/blob/main/investigation/large-maps/CLIENT.md#why-dense-terrain-failed)
can use up all 5,000 before a single unit moves.

The catch is that StarCraft divides the terrain into small rectangles,
then merges them. It needs room for all the rectangles at once. For
large maps, the framework lets StarCraft look for bigger rectangles
to begin with. The same lake map fits in 1,272 regions after the merge.

To [test the map boundaries](https://github.com/daltschu22/StarCraftModFramework/blob/main/investigation/large-maps/CLIENT.md#large-formations)
I send 400 Marines for a walk. One player sends 200 east across
column 256. The other sends 200 south across row 256. Nobody gets the
order to turn around until every last Marine makes it across. Both
players win when all 400 get home.

I ran that test with two copies of StarCraft on one PC. Large maps are
experimental. Complicated terrain can still exhaust the region limit.
Long matches and co-op between separate PCs still need testing.

## Two players, two sets of orders

On a much smaller map called [Dustline Outpost](https://github.com/daltschu22/StarCraftModFramework/blob/main/custom/scripting/QUICKSTART.md#run-a-quest-board-on-one-map),
each of us has a Vulture, a few Marines and a job board. I can head west
to pick up a power cell while my friend goes looking for a missing convoy.
If I get back first I can collect my money, pick up another Marine and
take a second job while he's still out there.

Each player sees a different board. Both copies of StarCraft run the same
Lua script. When I click a button, both games get my choice and know
which player made it. The script keeps track of our jobs separately.
Once we've each made two deliveries, we have to hold the south gate
together to win.

The [Lua 5.4 API](https://github.com/daltschu22/StarCraftModFramework/blob/main/custom/scripting/README.md)
lets you control units, change how weapons deal damage, create abilities
and draw your own interface. You can give each player a different briefing
with animated portraits, voice lines and captions. The Map Kit lets you
preview either player's interface and test the script without opening StarCraft.

## What goes in the save?

In [one co-op test](https://github.com/daltschu22/StarCraftModFramework/blob/main/docs/AUDIT.md#dustline-play-checks)
I had both players pick up a power cell and disconnected the game after
only one of them got paid.

When you resume, Dustline puts both squads back at the outpost. The
first player has 50 minerals. The second player still has the power cell
and can turn it in as soon as the mission loads.

The mod decides [what to remember](https://github.com/daltschu22/StarCraftModFramework/blob/main/custom/scripting/README.md#resume-a-mission-from-a-summary).
Dustline saves jobs, cargo and completed deliveries. It leaves out unit
positions and damage. The host keeps the autosave once both games agree
on it. A campaign can also carry decisions and resources into later maps.

Sometimes all you need to remember is which map comes next. In the
co-op version of *The Reckoning*, finish the rescue with five minutes
left on the clock and you get the bonus mission *Dark Origin*. Do it
with 4:59 left and you go straight to *Omega*. Both count as wins. The
launcher [checks which ending ran](https://github.com/daltschu22/StarCraftModFramework/blob/main/docs/AUDIT.md#the-five-minute-boundary)
in both games before saving the next mission.

## Playing a campaign

For a linear campaign, put your two-player maps in a folder and number
them in the order you want to play them. Add a `campaign.json` file for
branching paths, custom briefings or alternate difficulty settings. The
[Map Kit](https://github.com/daltschu22/StarCraftModFramework/blob/main/custom/scripting/QUICKSTART.md)
can bundle the maps, scripts, artwork and sound into one ZIP.

I use [ShieldBattery](https://github.com/ShieldBattery/ShieldBattery) to
run private games. Both players need the same [Windows launcher](https://github.com/daltschu22/StarCraftModFramework/releases/latest),
StarCraft installed through Battle.net and a shared LAN or private VPN.
The free edition works. The HD graphics in the screenshot require Remastered.

When I host, I can send my friend an invitation and let him download
the mod directly from me. Compatible Lua scripts run by default, so
only open mods you trust. We stay in the same room between missions
and retries. If we call it a night, the save is on my PC.

For the six StarCraft and Brood War story campaigns, we each need the
[co-op campaign ZIP](https://www.moddb.com/mods/starcraft-coop-campaign/downloads/coopcampaign-v1-2-3-bug-fix-update)
by R4Z0R84, TyrZ and Radio_Free_Zerg. Their pack has 78 maps. The launcher
handles the mission order, gives us a choice of Regular or Easy at each
briefing and applies [mission fixes](https://github.com/daltschu22/StarCraftModFramework/blob/main/docs/SINGLE-PLAYER.md#what-the-launcher-fixes)
to temporary copies. You can leave the ZIP exactly as you downloaded it.
