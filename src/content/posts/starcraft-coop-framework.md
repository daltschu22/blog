---
title: "Building a Modding Framework for StarCraft and Brood War"
description: "How I built the tools to make and play StarCraft mods, and how we used them to put siege ladders and directional tank armor into Brood War."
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
alone.

The client also lets me change parts of the engine. The map pictured
above uses [experimental support for 512 × 512 tiles](https://github.com/daltschu22/StarCraftModFramework/blob/main/investigation/large-maps/CLIENT.md#native-melee).
I can [zoom out](https://github.com/daltschu22/StarCraftModFramework/blob/main/PLAY.md#camera-controls)
to watch two fights at once while my friend stays zoomed in. Fog of war
still applies.

I embedded Lua 5.4 in the game client to let authors write their own rules.
Scripts can control units, change how combat works and draw custom
interfaces. They can also play voice lines, animate portraits and draw
markers that follow units around the map as you scroll and zoom.

The game and the Map Kit share the Rust implementation of the
[scripting API](https://github.com/daltschu22/StarCraftModFramework/tree/main/custom/scripting).
That lets me run a script against a set of test units and
[preview either player's interface](https://github.com/daltschu22/StarCraftModFramework/blob/main/custom/scripting/QUICKSTART.md#preview-a-player-specific-briefing)
without starting StarCraft every time I edit a file.

## Two mods we've built with it

In *Morrowgate: One Long Night*, a friend and I have to hold a fortress
until the great bell rings at sunrise. I defend the main gate and the
belfry. He has the cavalry and the eastern end of the wall. The army
outside the walls brings ladders.

How do you get a soldier up a ladder in StarCraft?

As far as StarCraft's pathfinding is concerned, he's standing at the
foot of the wall. Our Lua script plays his climbing animation and
[lifts his sprite](https://github.com/daltschu22/StarCraftModFramework/blob/main/custom/scripting/README.md#change-a-pose)
a little each frame. When he reaches the top, the script finds a spot
on the wall, moves the actual unit there and lets him fight. The soldiers
climb two abreast. Break the ladder halfway through and both fall.

For *Operation: Iron Front*, we replaced the Terran units, right down
to the portraits, command buttons and voices coming over the radio.
You fight the computer or another player for control of seven sectors
of a World War II battlefield. If there's a heavy tank guarding the
rail depot, it's worth sending somebody around behind it.

The framework lets Lua [react to a weapon hit](https://github.com/daltschu22/StarCraftModFramework/blob/main/custom/scripting/README.md#react-to-weapon-hits).
Iron Front compares the shooter's position with the direction the tank
is facing. The front armor absorbs part of the damage. A hit from behind
does extra damage and can briefly delay the tank's return fire. You
can also call in artillery from a custom panel in the game. Check the
weather first. Heavy rain spreads the shells over a wider area.

<figure id="operation-iron-front">
  <a href="/images/starcraft/iron-front-doctrines.png">
    <img src="/images/starcraft/iron-front-doctrines.png" width="1580" height="957" loading="lazy" alt="Operation: Iron Front’s doctrine menu offers Armored Blitz, Siege Artillery and Airborne Assault above the Allied base." />
  </a>
  <figcaption>We built Iron Front’s doctrine menu in Lua. If I pick Siege Artillery, each barrage fires four extra shells and they land closer together.</figcaption>
</figure>

Deciding where to draw the line was one of the more interesting parts
of writing the API. StarCraft already knows where a unit is, which way
it's facing and what just hit it. My job was to get that information
into Lua and give the mod author enough control to decide what happens
next.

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

Each PC runs the simulation and the mod's scripts. That makes something
as simple as adding a button to the screen a multiplayer problem.

In Morrowgate, my friend gets a button to send his riders into
formation. I get one to move my siege engines. When he clicks his
button and picks a spot on the map, both games need to know exactly
where the riders are going and when to send them. I put the
[order and the coordinates](https://github.com/daltschu22/StarCraftModFramework/blob/main/custom/scripting/README.md#choose-a-map-point)
through StarCraft's turn system so both copies of the script get them
on the same frame.

A night in Morrowgate takes about 70 minutes. I'd hate to lose the
whole evening to a dropped connection ten minutes before dawn. The
framework lets a mod [save partway through a mission](https://github.com/daltschu22/StarCraftModFramework/blob/main/custom/scripting/README.md#resume-a-mission-from-a-summary).
Between assaults, Morrowgate records the time of night, the next attack,
both players' supplies and the surviving troops, 16 units per frame.
When the host picks **Continue from autosave**, the script uses that
information to rebuild the siege in a fresh game.

At the end of the mission the launchers compare what happened. If we
won, the host saves the next mission along with any decisions the mod
wants to carry forward. If we lost, we can retry. If we disagree about
the ending, the launcher leaves the save alone.

## Testing the whole thing

I use Lua to build testing tools right into the game. To try out
Legolas’s Twelve Arrows in *Helm’s Deep*, I can put a dozen Uruk
warriors in front of him without waiting for the siege to start.

<figure>
  <a href="/images/starcraft/helms-deep-sandbox.png">
    <img src="/images/starcraft/helms-deep-sandbox.png" width="1580" height="957" loading="lazy" alt="A battering ram and troops in the courtyard at Helm’s Deep, with hero abilities on the left and unit placement controls across the top." />
  </a>
  <figcaption>The Helm’s Deep solo sandbox. The top row lets me place troops on either side, clear the attackers and reset hero abilities without restarting the map.</figcaption>
</figure>

To test how the launcher handles a full campaign, I use one I didn't write.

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
