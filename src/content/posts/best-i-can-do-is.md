---
title: "Generating Pawn Stars on a DGX Spark"
description: "How I use Qwen, FLUX and MiniMax H3 to generate episodes for a 24/7 AI TV channel on a single GPU."
date: 2026-12-11
tags: [homelab, machine-learning, video]
draft: false
---

Here's how I put together a 24/7 AI-generated version of *Pawn Stars* at
[besticandois.com](https://besticandois.com/).

## Training a scriptwriter

The first step is to train a language model to write a *Pawn Stars*
script. Each episode of my show covers one deal, so I needed a way to
pull individual negotiations out of the original episodes.

I used FFmpeg to extract the closed captions from 204 episodes. That gave
me 112,571 lines of dialogue, each with a start and end time. I wrote a
Python script that looks for gaps of at least 8.5 seconds between captions
and phrases that suggest a new customer has walked in. It identified 1,043
possible deals, 909 of which contained prices or negotiation language.

To teach the model how the people in the shop talk, I split 105 of those
negotiations into pairs. The first few lines of dialogue serve as the
prompt and the rest of the conversation is the response.

I also needed the model to break a conversation into shots. For that part
of the training set, I used a language model to convert 192 transcripts
into JSON scripts. I paired each script with a prompt describing the kind
of deal to write.

I used those 297 examples to fine-tune Qwen3-14B on my NVIDIA DGX Spark.
I trained a rank-32 LoRA for three passes through the dataset. LoRA keeps
the original model weights fixed and saves the adjustments in a separate
file I can load alongside the model.

## Writing new episodes

The same transcripts give me a second way to generate scripts. For the
episodes on the channel, I run Qwen4 in FP8 on the Spark. I pick two
negotiations at random and include a short excerpt from each in the
prompt. I ask Qwen4 to invent a new deal using the pacing and phrasing
of those conversations.

To make the script usable by the video renderer, I ask for an ordered
list of shots in JSON. Each shot specifies who's speaking, where they
are, how to frame the shot and what they say. I also ask for visual
descriptions of the guests and the item so I can generate images of them.

I keep the asking price, appraisal and final offer in separate fields.
That lets me check the negotiation in Python and use the same prices in
the dialogue and the graphics.

I write a batch of scripts to SQLite before switching the Spark over to
image and video generation.

## Teaching the video model what the show looks like

To get the same camerawork and lighting as *Pawn Stars*, I trained a
second LoRA, this time for the MiniMax H3 video model.

I used FFmpeg's scene detection to find the camera cuts in the original
episodes. Between those cuts I pulled out clips about five seconds long.
I wanted continuous footage of people in the shop, so I used a vision
model to filter out archival photos, cutaways and shots with graphics
across the bottom.

That left me with 51 clips from 19 episodes, about four and a half
minutes of footage. I had the vision model describe the camera angle,
lighting and people in each clip, then fed the clips and their captions
into `musubi-tuner` to train the LoRA on video alone.

## Giving each person a face and a voice

Before I can render a shot, I need a picture of the person speaking and
a short recording of their voice.

For the regular cast, I use the speaker labels and timestamps in the
closed captions to find stretches where one person is talking. I extract
a voice sample and still frames from that part of the episode. For new
guests, I use FLUX3-K to generate portraits from the descriptions in the
script and pick voice samples from the [LibriSpeech](https://www.openslr.org/12/)
collection of audiobook recordings.

I also use FLUX3-K to generate an image of the item. I combine the item,
the people and stills of the shop to make a reference image for each
speaker and camera setup. When the camera cuts back to the same person,
I reuse the image to keep everything in place.

## Rendering the dialogue

With the reference images ready, I load MiniMax H3 Ref2VA Turbo and the
video LoRA into ComfyUI. I give H3 the image, the voice sample and the
line of dialogue for each shot. It generates the speech and video together.

That means I have to decide how long the shot will run before I have any
audio to measure. I estimate how many words the speaker will say, counting
prices and dates the way you'd read them aloud. I allow 3.25 words per
second plus 0.35 seconds for a breath.

I multiply that duration by 24 frames per second and round to the nearest
frame count H3 accepts, `17n + 5`. I render all the shots at 928 × 512 in
one ComfyUI session so the model stays in GPU memory between shots.

## Putting it on the air

Once I have all the clips, I use Pillow to draw the names and prices on
transparent overlays. FFmpeg adds the overlays, encodes the shots as
H.264 and joins them in script order. I keep the dialogue in lossless
ALAC until I mix in the music, then encode the soundtrack as stereo AAC.

I send the finished MP4 to a separate server that broadcasts the channel
using HTTP Live Streaming (HLS). I use four-second segments, so at 24 fps
I place a keyframe every 96 frames across the full edit. That lets the
server split the video into segments without encoding it again.

The server adds each new episode to the rotation and builds a rolling HLS
playlist from the saved segments.

## Render time

I measured render times for 37 episodes totaling 81 minutes of TV. The
Spark spent 24 hours and 28 minutes generating images and video. Assembling
the MP4s took another 39 minutes. That's about 19 minutes of processing
per minute of finished TV, excluding script generation.
