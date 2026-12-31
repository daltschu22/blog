---
title: "Building a Modding Framework for StarCraft and Brood War"
description: "How I built the tools to write, package and play StarCraft mods, from the map editor to a private co-op game."
date: 2026-12-29
updated: 2026-12-31
tags: [starcraft, gaming, software]
draft: false
project: "https://github.com/daltschu22/StarCraftModFramework"
image: "images/starcraft/four-rivers-512.png"
imageAlt: "A Terran Command Center and four SCVs beside a mineral field in StarCraft: Remastered."
imageWidth: 1074
imageHeight: 636
---

I built [StarCraft Mod Framework](https://github.com/daltschu22/StarCraftModFramework)
to make it easier to write, share and play mods for the original StarCraft
and Brood War. It runs single-player scenarios, private multiplayer games
and entire two-player campaigns.

I wanted to be able to make a campaign with a map editor and a text
editor, open it in the launcher and invite a friend. He'd get the maps,
scripts, artwork and sound directly from me. We could play a few missions
and pick up where we left off another night.

I wanted somebody else to be able to do the same thing without ever
talking to me. If you have to send me a pull request to get your
campaign into the launcher, I haven't built much of a framework.

## What goes in a mod?

The simplest campaign is a folder full of numbered two-player `.scm` or
`.scx` files. The launcher reads the maps to find the human players
and uses the filenames to put the missions in order.

Everything else can live alongside the maps.
`campaign.json` describes the briefings and the paths through the
campaign. `mod.json` can change unit and weapon stats. An `assets`
folder holds replacement graphics, sounds and other game data. For
more complicated rules you can write Lua.

I use the same [project reader](https://github.com/daltschu22/StarCraftModFramework/blob/main/custom/pack.mjs)
in the Windows launcher and the [Map Kit](https://github.com/daltschu22/StarCraftModFramework/blob/main/custom/scripting/QUICKSTART.md),
the command-line tools I wrote for mod authors. I can play straight
out of my working folder, build a ZIP and check that the two have the
same contents. My friend only needs the launcher and StarCraft.

## Getting StarCraft to run it

I built on [ShieldBattery](https://github.com/ShieldBattery/ShieldBattery),
an open source platform for playing StarCraft. Its game client gave me
a way to launch StarCraft with the map and players I'd picked and to
run my own code inside the game.

Where that code runs depends on what the mod wants to do. Changing
the cost of a unit is a matter of editing a temporary copy of the map.
Changing what the unit looks like means catching StarCraft in the act
of loading the artwork.

For that I wrote a [file handler](https://github.com/daltschu22/StarCraftModFramework/blob/main/windows/patches/coop-session.patch)
that looks up the requested filename in the mod. If there's a match,
StarCraft gets the mod's copy. Everything else loads as usual. I can
switch mods by opening a different folder and leave the game installation
alone. I also use the client for changes to the engine itself, including
extended camera zoom and experimental support for maps up to 512 × 512
tiles.

I embedded Lua 5.4 in the game client to let authors write their own rules.
Scripts can read what's happening in the simulation, control units,
change how combat works and draw their own interfaces. The game and
the Map Kit share the Rust implementation of the [scripting API](https://github.com/daltschu22/StarCraftModFramework/tree/main/custom/scripting).
That means I can run a script
against a set of test units and preview the interface without starting
StarCraft every time I edit a file.

## Where the campaign lives

StarCraft quits after every mission. The two of us stay connected.

I put the private room and the campaign in the launcher so they can
outlive any one game. The [desktop app](https://github.com/daltschu22/StarCraftModFramework/blob/main/docs/ARCHITECTURE.md)
has a C# interface. Node.js coordinates the session and a Rust backend
handles the connection, sets up each game and saves progress in SQLite.

When my friend joins, I can offer him the ZIP through the room. Before
we start, the launchers check that we have the same mod and agree on the
map, player assignments, briefing and difficulty. Once we both click
Ready, each PC starts a fresh copy of StarCraft.

Once we're playing, each PC runs the simulation and the mod's scripts.
That makes something as simple as adding a button to the screen a
multiplayer problem. I can draw a button that only my friend sees, but
if clicking it changes the game, my PC needs to know about it too. I
send the click through StarCraft's turn system so both copies of the
script get the same input at the same point in the game.

At the end of the mission the launchers compare what happened. If we
won, the host saves the next mission along with any decisions the mod
wants to carry forward. If we lost, we can retry. If we disagree about
the ending, the launcher leaves the save alone.

## Testing the whole thing

A particularly good test of the framework is a campaign I didn't write.

R4Z0R84, TyrZ and Radio_Free_Zerg made [two-player versions of all six
StarCraft and Brood War campaigns](https://www.moddb.com/mods/starcraft-coop-campaign).
Their pack has 78 maps. In *Backwater Station* we're players 1 and 2.
In *Desperate Alliance* we're players 2 and 3. By *The Jacobs Installation*
we're players 1 and 6. That's why I keep track of who's playing the
campaign separately from which slots we occupy on any given map.

I automated two copies of StarCraft on the same PC so I could run
through mission endings, compare both games and see which map the
launcher picked. The [campaign tests](https://github.com/daltschu22/StarCraftModFramework/blob/main/docs/AUDIT.md)
cover all 78 maps and 25 possible branch destinations. I also run the
launcher through interrupted downloads, disconnects and retries.

For my own mods I build the ZIP with the kit, host it in one launcher
and join from the other. The second launcher gets the mod through the
room and has no idea where my project folder is. That's a pretty good
way to find out if I forgot to include something in the ZIP.

The [source code](https://github.com/daltschu22/StarCraftModFramework)
and [Windows downloads](https://github.com/daltschu22/StarCraftModFramework/releases/latest)
are on GitHub. The free edition of StarCraft works. For
[co-op](https://github.com/daltschu22/StarCraftModFramework/blob/main/PLAY.md)
you'll need the same launcher on both PCs and a shared LAN or private VPN.
