---
title: "Building a Co-op Framework for the Original StarCraft"
description: "Play through StarCraft and Brood War with a friend, or turn your own maps into a campaign you can pick up together tomorrow."
date: 2026-12-29
tags: [starcraft, gaming, software]
draft: false
project: "https://github.com/daltschu22/StarCraftCoopFramework"
---

“One more mission?”

For a co-op campaign, saying yes should be easy. You win a mission, read the next briefing together and hit Ready. If it’s getting late, you can call it a night and pick up at that same briefing tomorrow.

That’s the experience I designed **StarCraft Coop Framework** around. I wanted anyone who makes StarCraft maps to be able to give two friends a whole campaign to play together.

## What a night of co-op looks like

One of you hosts a private room and sends the other an invitation. You each run StarCraft on your own PC. The launcher checks that you’ve both got the same mission, and once you’re both ready, the game starts.

Say you spend half an hour building up an army, push into the enemy base and realize neither of you left anyone at home. You lose. You’re still in the same room, so you can talk through what went wrong and try again.

If you’d like a little breathing room, the host can switch to **Easy** for the retry on missions that offer it. You can go right back to **Regular** for the next one.

The host keeps the campaign save. When you come back another night, you resume at the start of the saved mission. If you’re halfway through a siege, you’ll want to finish it before signing off.

## Give your maps a second act

Imagine you’ve made a map where two players have to evacuate a colony. You’ve got a great idea for a follow-up mission aboard the rescue ship. What if the friends who just barely got those colonists out could go straight into defending them in orbit?

You can build both missions in your usual StarCraft editor. Start with two allied human players and give them objectives they can complete together. For a simple campaign, number the maps in the order you want people to play them and share the folder with your friend.

You can also write a briefing for each mission, offer an easier version or give the campaign more than one route. The optional map kit helps you check the maps and the ZIP you’re about to share. Players only need your campaign, the launcher and StarCraft.

## Six campaigns you can play together

If you’d rather get straight to defending Mar Sara, the framework supports all six StarCraft and Brood War campaigns through the community’s [StarCraft & Brood War Co-op Campaign](https://www.moddb.com/mods/starcraft-coop-campaign).

**R4Z0R84, TyrZ and Radio_Free_Zerg** spent years figuring out how to divide armies, rework objectives and tune encounters so both players have something interesting to do. I’m grateful for how much care they put into giving us a way to share these missions with a friend.

I wanted to keep the little moments I remember from playing solo, too. On supported missions, you can both opt in to the original camera moves that pull your attention across the map when something important happens.

Easy mode can ease up on enemy attacks, thin out defenses or give you more minerals and gas to work with, depending on the mission. **TheHuntress** and **Smackstar** helped shape those choices through their work on [BALANCED](https://www.moddb.com/mods/starcraft-coop-campaign/addons/starcraft-co-op-campaign-balanced) and [Even Easier Mode](https://www.moddb.com/mods/starcraft-coop-campaign/addons/starcraft-co-op-campaign-even-easier-mode). The same co-op map pack covers both difficulties.

## When only one of you wins

During testing, we found a particularly strange way to end the seventh Protoss mission. Both players were in the same battle. One got a victory screen. The other lost.

The trouble came when the last enemy Nexus fell. One player started the scripted retreat about a second later than the other. That tiny gap was enough to give them different endings.

The fix checks the last Nexus before either player starts the retreat. When we played that sequence again, both players saw the retreat at the same time, won together and went straight into the next mission. The launcher applies the fix to a temporary copy, so your downloaded maps stay intact.

That’s the kind of thing I want to catch before anyone spends their evening playing through a mission. Testing includes running two copies of StarCraft on one PC and playing out specific moments like that retreat. There’s still more to check on separate PCs, especially how the difficulty feels with two people making decisions on the fly.

## Play with a friend

You’ll each need a 64-bit Windows PC, StarCraft installed through Battle.net and a shared home network or private VPN. The free StarCraft client works. If you’re playing the six campaigns, you’ll both need the [co-op map pack from ModDB](https://www.moddb.com/mods/starcraft-coop-campaign/downloads/coopcampaign-v1-2-3-bug-fix-update). You can skip that download for your own maps.

The [project on GitHub](https://github.com/daltschu22/StarCraftCoopFramework) has setup instructions for players and a guide for map makers. The framework is a free, unofficial project built on [ShieldBattery](https://github.com/ShieldBattery/ShieldBattery). Thanks to everyone there who made it possible to bring two players into the same game.
