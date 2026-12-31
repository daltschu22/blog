---
title: "Generating infinite Pawn Stars"
description: "How I turned a $450 talking thermos into two minutes of AI-generated TV on a DGX Spark."
date: 2026-12-11
updated: 2026-12-31
tags: [homelab, machine-learning, video]
draft: false
project: "https://github.com/daltschu22/infinite-pawn"
image: "images/best-i-can-do-is/gold-and-aluminum-pawn.webp"
imageAlt: "The neon Gold & Aluminum Pawn sign against the Las Vegas skyline at sunset"
imageWidth: 1672
imageHeight: 941
---

Marvin wants $450 for a thermos that tells you the time and temperature.
Brick, the owner of the pawn shop, is worried about what happens if the
voice module dies.

> No voice module, no market. It's a paperweight without it. I'm taking a risk here.

I'd argue it's still a thermos.

I run a 24/7 AI-generated version of *Pawn Stars* at
[besticandois.com](https://besticandois.com/). For this episode, *The Talking
Thermos*, my NVIDIA DGX Spark spent **53 minutes rendering 19 shots**.
The whole thing runs just over two minutes.

## Writing the deal

I aim for 90 seconds to two minutes per deal. To get a feel for how
those conversations go, I use FFmpeg to pull the closed captions out
of *Pawn Stars* episodes. My [Python script][captions] splits them into
deals by looking for gaps of at least 8.5 seconds or a familiar question
like “What did you bring?”

I run Qwen4 in FP8 on the Spark and give it excerpts from two of those
deals, an outline and a list of items the shop has seen recently. Two
out of every three scripts get an extra instruction to come up with a
ridiculous item or backstory and have everyone play it straight.

The script doubles as a shot list. Here's part of **shot 4**, where
Marvin names his price.

```json
{
  "speaker_display": "Marvin",
  "dialogue": "I'm looking to sell it. A guy online told me these go for $450.",
  "camera": "Medium close-up on Marvin, slight low angle.",
  "action": "Marvin crosses his arms, nods once, holds steady eye contact.",
  "frames": 141
}
```

<figure>
  <img src="/images/best-i-can-do-is/asking-price.webp" width="928" height="512" loading="lazy" alt="Marvin stands at the counter with his arms crossed. The graphic beside him reads Asking $450." />
  <figcaption>Marvin got the part about crossing his arms. I add the price tag later with Pillow and FFmpeg.</figcaption>
</figure>

## Why 141 frames?

MiniMax H3 generates the video and speech together. I have to tell it
how many frames to make before I can hear how fast Marvin talks.

The [voice prompt][prices] spells out $450 as “four hundred fifty
dollars.” That brings his line to **17 spoken words**. I budget 3.25
words per second and give him another 0.35 seconds to breathe.

At 24 fps that works out to 134 frames. H3 only accepts [frame
counts][frames] of the form `17n + 5`, so I round to the nearest one.

```python
seconds = 17 / 3.25 + 0.35
wanted = round(seconds * 24)
n = round((wanted - 5) / 17)
print(17 * n + 5)  # 141
```

The [timing code][timing] gives Marvin **5.875 seconds** to name his
price. It took the Spark a minute and 53 seconds to get him to say it.

## Teaching H3 the look of the show

There's music under a lot of the dialogue in *Pawn Stars*. I still
wanted those shots for the lighting and camerawork, so I trained in
two passes using [musubi-tuner](https://github.com/kohya-ss/musubi-tuner).
Both passes update the same LoRA, a small set of weights I load
alongside H3.

| What I trained on | Clips | Steps |
| --- | ---: | ---: |
| Video and shot descriptions | 300 | 600 |
| Video, isolated speech and dialogue transcripts | 118 | 160 |

**First pass.** I pulled about five seconds at a time from 190 episodes,
keeping each clip between camera cuts. I gave a vision model three
frames from each clip and asked it to describe the shot and flag
cutaways, archival photos and graphics. I left the audio out entirely.

**Second pass.** I used [Demucs](https://github.com/facebookresearch/demucs)
to separate the voices from the music and checked
[Whisper's transcripts](https://github.com/openai/whisper) against the
closed captions. I split each clip in half and computed a speaker
embedding for each half. Comparing those two vectors helped me catch
clips where somebody else jumped in halfway through.

## The handshake

Once I've saved a batch of scripts in SQLite, I switch the Spark over
to rendering. I load H3 Ref2VA Turbo and my LoRA in
[ComfyUI](https://github.com/Comfy-Org/ComfyUI). Each shot needs three
things.

- **A picture.** I use FLUX3-K to generate a portrait of Marvin and a
  close-up of the thermos, then combine them with a still of the shop.
- **A voice.** Marvin's comes from an audiobook reader in
  [LibriSpeech](https://www.openslr.org/12/). For the regular cast I use
  the caption timestamps to find clips where one person speaks alone.
- **A line and some direction.** I send H3 the dialogue, camera angle
  and action from the script. It renders at 928 × 512 and 24 fps.
  For the regular cast I run a second pass on the audio while keeping
  the picture fixed.

I [reuse the same picture][reuse] of Marvin at the counter for shots
2, 4, 7 and 15. That keeps his face, shirt and thermos consistent
every time I cut back to him.

Then Brick offers him $125 and Marvin accepts. Look back at shot 4.
Whose hand is he going to shake?

Brick's camera angle already has both of them in it. For shot 18, I
[ask FLUX3-K][handshake] to put their hands together over the counter
in that picture, then give H3 **Marvin's** voice and line.

<figure>
  <img src="/images/best-i-can-do-is/handshake.webp" width="928" height="512" loading="lazy" alt="Brick and Marvin shake hands over the glass counter. The silver thermos sits just behind their hands." />
  <figcaption>Shot 18. “Yeah, I'll take it. Cash sounds good right about now.”</figcaption>
</figure>

## Putting it on the air

I check each clip for usable audio, intact video and the expected frame
count. If I want another take, I can rerender just that shot.

I clean up the regular cast's audio with
[DeepFilterNet3](https://github.com/Rikorose/DeepFilterNet) and stitch
the shots together with FFmpeg. My [audio mix][mix] feeds a copy of the
dialogue into a [sidechain compressor](https://ffmpeg.org/ffmpeg-filters.html#sidechaincompress)
so the music gets quieter whenever somebody talks.

The [broadcast server][hls] splits the finished MP4 into four-second
segments for [HTTP Live Streaming](https://developer.apple.com/streaming/).
At 24 fps that's one keyframe every 96 frames. I put those in during
the edit so the server can copy the video without encoding it again.

With the opening and a three-second trivia card while Brick waits for
his expert, *The Talking Thermos* comes out to **2,898 frames**.

I probably should've given the thermos a line.

[captions]: https://github.com/daltschu22/infinite-pawn/blob/2c0e9c24e9006f296ccc9702cf61b348e54905e2/infinite_pawn/script_corpus.py#L62-L83
[prices]: https://github.com/daltschu22/infinite-pawn/blob/2c0e9c24e9006f296ccc9702cf61b348e54905e2/infinite_pawn/negotiation.py#L223-L239
[frames]: https://github.com/daltschu22/infinite-pawn/blob/2c0e9c24e9006f296ccc9702cf61b348e54905e2/infinite_pawn/config.py#L74-L77
[timing]: https://github.com/daltschu22/infinite-pawn/blob/2c0e9c24e9006f296ccc9702cf61b348e54905e2/infinite_pawn/shot_timing.py#L20-L25
[reuse]: https://github.com/daltschu22/infinite-pawn/blob/2c0e9c24e9006f296ccc9702cf61b348e54905e2/infinite_pawn/renderer.py#L463-L487
[handshake]: https://github.com/daltschu22/infinite-pawn/blob/2c0e9c24e9006f296ccc9702cf61b348e54905e2/infinite_pawn/renderer.py#L512-L521
[mix]: https://github.com/daltschu22/infinite-pawn/blob/2c0e9c24e9006f296ccc9702cf61b348e54905e2/infinite_pawn/compositor.py#L795-L801
[hls]: https://github.com/daltschu22/infinite-pawn/blob/2c0e9c24e9006f296ccc9702cf61b348e54905e2/infinite_pawn/broadcaster.py#L78-L105
