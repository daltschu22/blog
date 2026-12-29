---
title: "Building a Co-op Framework for the Original StarCraft"
description: "How I linked StarCraft maps into two-player campaigns and why one Brood War mission has 21 different versions."
date: 2026-12-29
tags: [starcraft, gaming, software]
draft: false
project: "https://github.com/daltschu22/StarCraftCoopFramework"
---

I wrote a launcher for playing StarCraft campaigns with a friend. You
open a private room, send your friend an invitation and the launcher handles
switching maps after each mission. If you lose, you can retry in the same
room. The host keeps the save, so you can pick up at the beginning of
that mission later.

[StarCraft Coop Framework](https://github.com/daltschu22/StarCraftCoopFramework)
works with your own maps and all six of the original StarCraft and Brood War
campaigns. For those six, I used the
[co-op maps](https://www.moddb.com/mods/starcraft-coop-campaign) that
R4Z0R84, TyrZ and Radio_Free_Zerg put together.

## Picking the next map

If you open the Brood War Zerg folder in the co-op map pack you'll find
21 versions of the fourth mission, *The Liberation of Korhal*.

In the previous mission, *The Kel-Morian Combine*, you can infest up to
five Terran Command Centers and take them with you to Korhal. In single
player, StarCraft only needs to know how many you infested. In co-op it
also matters who owns them.

If I infest two and my friend infests one, we need a different map than
if I infest one and he infests two. Between the two of us there are 21
ways to split up zero to five Command Centers.

The co-op map already figures this out at the end of *The Kel-Morian
Combine*. I have the launcher check which of the 21 endings ran and record
which map to load next.

## Testing the maps

I didn't want to get 45 minutes into a mission with a friend and find out
a trigger was broken. I ran two copies of StarCraft on the same PC and
automated parts of the missions so I could replay the same sequence of
events in both games.

One of the stranger results came from *Homeland*, the seventh Protoss
mission. I got a victory screen in one copy of StarCraft and a defeat
screen in the other.

When the last enemy Nexus fell, the map checked whether the first player
should retreat, set the flag for the retreat, then checked the second
player. By the time it got back around to the first player, the second
player had a 25-frame head start on the ending.

I moved the check for the last Nexus ahead of both players' retreat
triggers and ran it again. Both players won on the same frame and the
launcher loaded the next mission.

The launcher makes [these fixes](https://github.com/daltschu22/StarCraftCoopFramework/blob/main/SINGLE-PLAYER.md#what-the-launcher-fixes)
on a temporary copy of the map. Your original files stay intact.

## Playing your own maps

For a simple campaign, put your two-player maps in a folder and number
them in the order you want to play them. You can also add a
`campaign.json` file to write briefings, set up alternate routes or
include an easier version of a mission.

You both need the same maps, the launcher and StarCraft installed through
Battle.net. The free version works. I built the launcher around
[ShieldBattery](https://github.com/ShieldBattery/ShieldBattery). Both PCs
need to be on the same LAN or private VPN.

## Playing the original campaigns

For the six StarCraft and Brood War campaigns you'll both need the [campaign ZIP from ModDB](https://www.moddb.com/mods/starcraft-coop-campaign/downloads/coopcampaign-v1-2-3-bug-fix-update).
The host can switch between Regular and Easy before each mission, even
on a retry. Regular uses the map authors' difficulty. On Easy, some enemy bases start
with damaged defenses and some of the mineral patches and geysers near
your base have more resources. On most maps the computer also runs an
easier AI.

I borrowed ideas from TheHuntress's [BALANCED](https://www.moddb.com/mods/starcraft-coop-campaign/addons/starcraft-co-op-campaign-balanced)
and Smackstar's [Even Easier Mode](https://www.moddb.com/mods/starcraft-coop-campaign/addons/starcraft-co-op-campaign-even-easier-mode).
You don't need to download either add-on.

Thanks to R4Z0R84, TyrZ and Radio_Free_Zerg for the years they put into
these maps. I especially appreciate whoever sat down and made 21 versions
of Korhal.

The [source and setup instructions](https://github.com/daltschu22/StarCraftCoopFramework)
are on GitHub.
