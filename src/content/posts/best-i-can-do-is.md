---
title: "Generating infinite Pawn Stars"
description: "How I use Qwen4, FLUX3-K and MiniMax H3 on a DGX Spark to turn a pawn shop negotiation into a TV episode."
date: 2026-12-11
updated: 2026-12-17
tags: [homelab, machine-learning, video]
draft: false
---

Here's how I put together a 24/7 AI-generated version of *Pawn Stars* at
[besticandois.com](https://besticandois.com/).

## Writing the script

The first step is to get a language model to write a complete pawn shop
deal. I aim for 90 seconds to two minutes per episode, with enough time
for the seller to tell the story of how they got the item before anyone
starts talking about money.

To give the model a feel for how those conversations go, I use FFmpeg to
pull the closed captions out of *Pawn Stars* episodes. A Python script
splits each transcript into individual deals by looking for long gaps
between captions and phrases that signal a new customer walking in.

I run Qwen4 in FP8 on an NVIDIA DGX Spark. For each new script, I give
it two short excerpts from those negotiations, an outline and a list
of items the shop has seen recently. Two out of every three scripts get
an extra instruction to make the premise funny and play the deal straight.

Qwen returns the script as a JSON document that doubles as a shot list.
Each shot specifies who's speaking, what they say, where the camera is
and what the person is doing. The script also includes visual descriptions
of the guests and the item.

## Keeping the numbers straight

I want Qwen to be able to rewrite a line without renegotiating the deal.
I store the asking price, appraisal and final offer in separate fields.
My Python code works out the intermediate bids. The shop can raise its
bid up to the final offer, and the seller can come down from the asking
price.

Each amount belongs to a specific speaker and line. When Qwen edits the
dialogue, it puts `[PRICE]` where the dollar amount goes. Python fills
in the number and uses the same value for the on-screen graphic.

I also have Qwen read the dialogue without the camera directions. I ask
whether someone listening could follow where the item came from, what
each person wants and why the deal ends the way it does.

## Training the video model

To get the camerawork and lighting of *Pawn Stars*, I use a LoRA I
trained for MiniMax H3. A LoRA is a small set of weight adjustments
I can load alongside the base model. I train it in two stages.

For the first stage, I use FFmpeg to find camera cuts and extract about
five seconds of uninterrupted footage at a time. I give a vision model
three frames from each clip and ask it to describe the shot and flag
cutaways, archival photos and graphics.

The training set contains 300 clips from 190 episodes. I use
`musubi-tuner` to train on the video and captions for 600 steps.
Leaving out the audio lets me use shots with music playing under the
dialogue.

For the second stage, I use Demucs to separate the voices from the
soundtrack. I transcribe the isolated speech with Whisper and compare
it with the closed captions. I split the audio in half and compute a
speaker embedding for each half. Comparing those two vectors helps me
pick out clips where the same person is talking throughout.

I pair the isolated speech with the original video and add the spoken
words to the description of each shot. I train the same LoRA for
another 160 steps on 118 of these clips.

## Rendering a conversation

Once I have a batch of scripts saved in SQLite, I switch the Spark over
to generating images and video. I render one shot at a time, so I need
a way to keep the people and the item in the same places when the camera
cuts back and forth.

I start by feeding the descriptions from the script into FLUX3-K to
generate a portrait of each new guest and a close-up of the item. I
combine those with stills of the shop and the regular cast to make a
reference image for each camera setup. I reuse that image every time
I cut back to the same speaker at the counter.

I also need a short recording of each person's voice. For the regular
cast, I use the speaker labels and timestamps in the closed captions to
find stretches where one person is talking. For guests, I use samples
from [LibriSpeech](https://www.openslr.org/12/), a collection of people
reading audiobooks.

I load MiniMax H3 Ref2VA Turbo and the LoRA into ComfyUI on the Spark.
For each shot I give H3 the image, the voice sample and the scripted
line. H3 generates the speech and video together at 928 × 512 and
24 frames per second. For the regular cast I run a second pass that
refines the audio while keeping the picture fixed.

H3 needs a frame count before I have any audio to measure. I count
prices and dates the way you'd say them out loud and allow 3.25 words
per second plus 0.35 seconds for a breath. I multiply that duration by
24 and round to the nearest frame count H3 accepts, `17n + 5`.

## Checking what the cast actually says

The price on the screen comes straight from the script. To check the
price the audience hears, I run Whisper on the CPU and give it the
audio from each take without showing it the script.

My Python code compares the transcript with the approved line. It
allows small differences in phrasing, but the dollar amounts have to
match.

If the price is off, I spell it out in words and have H3 generate another
take with the same voice and reference image. I allow up to three takes
per shot.

## Putting it on the air

Once I have the dialogue, I run the regular cast's lines through
DeepFilterNet3 to remove background noise. I use Pillow to draw the
names and prices and FFmpeg to overlay them and join the shots in
script order. When I mix in the music, I use the dialogue to control
a sidechain compressor so the music gets quieter while someone speaks.

I send the finished MP4 to a separate server that broadcasts the channel
using HTTP Live Streaming (HLS). I use four-second segments, so at
24 fps I place a keyframe every 96 frames across the full edit. That
lets the server split the video into segments without encoding it again.

The server adds each new episode to the rotation while the Spark works
on the next one. I cap the lineup at 81 episodes. Once it's full, each
new episode replaces the oldest one.
