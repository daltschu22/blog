---
title: "Give your server a phone number"
date: 2026-10-07
updated: 2026-12-31
tags: [homelab, twilio, automation]
draft: false
project: "https://github.com/daltschu22/dial-in-trigger"
image: "images/hummingbird-project/phone-scene.jpg"
imageAlt: "The phone scene from The Hummingbird Project"
imageWidth: 1280
imageHeight: 720
---

I've been obsessed with [this scene](https://www.youtube.com/watch?v=tOLr1pkdr9Q)
in the 2018 movie *The Hummingbird Project* for a while. Dial a phone number,
punch in a code, and execute a script on your server. Very cool.

I wanted to replicate this myself. Here's how I did it.

I used Twilio for the phone number and a small Python app to handle the call.
When someone calls, Twilio sends a request to the app's `/voice` endpoint.

## Answering the call

The app answers with a few lines of XML that Twilio calls TwiML. They tell
Twilio to play the beep, collect the digits and send them to `/activate`.

```xml
<Response>
  <Gather input="dtmf"
          action="https://example.com/activate?nonce=SESSION_TOKEN"
          method="POST"
          finishOnKey="#"
          actionOnEmptyResult="true"
          timeout="10">
    <Play>https://example.com/greeting</Play>
  </Gather>
  <Hangup/>
</Response>
```

`example.com` would be your own server. The app generates a new session
token for each call and puts it in the callback URL as `nonce`.

`Play` fetches the greeting audio. I used the beep from the
[official Asterisk sound pack](https://downloads.asterisk.org/pub/telephony/sounds/).
`Gather` listens for keypad input, with up to ten seconds between digits. The
pound key submits immediately. Otherwise, the timeout submits whatever was
entered, even if I didn't press a key.

## Checking the code

The app uses Twilio's SDK and my account's Auth Token to
[check the signature](https://www.twilio.com/docs/usage/webhooks/webhooks-security)
on both webhooks. It also checks the account SID and destination number and
limits how many calls can try a code in a five-minute window.

Twilio sends the keys I pressed in a form field called `Digits`. The
[`/activate` handler][activate] compares them with the code I set. It passes
the result of that comparison to `store.activate`, so the digits themselves
never go into the database.

```python
digits = request.form.get("Digits", "")
matches = hmac.compare_digest(digits.encode(), config.code.encode())
result = store.activate(
    request.form["CallSid"], request.form["From"], nonce, matches
)
```

If the app queues the job but Twilio misses the response, a second request
could start the script all over again. To prevent that, [`store.activate`][store]
looks up the call by its ID (`CallSid`), checks the caller and session token,
then returns any decision it already made for that call.

```python
if call["outcome"] != "open":
    return call["outcome"]
```

When the app accepts a code, it queues the job and saves `accepted` in the
same SQLite transaction. A retry gets the same answer without queuing another
job. The app remembers `denied` too, so if I punch in the wrong code, I have
to call back.

## Running the script

I deploy the app through Coolify, with Terraform managing the application and
its environment variables.

Cloudflare Tunnel routes the webhooks to one container. A second container
runs a worker that reads the SQLite queue and has no public endpoint. As soon
as the job is queued, I hear “Command accepted.” I can hang up while the
worker runs the script and records its exit status.

I mount the script in the worker container and set its path with
`TRIGGER_SCRIPT`. The [worker] runs that file directly. The only thing
from the call that reaches the script is the call ID.

```python
env = {
    "PATH": "/usr/local/bin:/usr/bin:/bin",
    "LANG": "C.UTF-8",
    "HOME": pwd.getpwuid(os.getuid()).pw_dir,
    "DIAL_IN_STATE_DIR": str(config.state),
    "TRIGGER_CALL_SID": sid,
}
process = subprocess.Popen(
    [str(config.script)], cwd=config.script.parent, env=env,
    stdin=subprocess.DEVNULL, start_new_session=True,
)
```

For testing, I used this [demo script][demo]. It writes one line per run
with the time, call ID and hostname.

```sh
#!/bin/sh
set -eu
printf '%s call=%s host=%s\n' "$(date -u +%FT%TZ)" \
    "$TRIGGER_CALL_SID" "$(hostname)" >> "$DIAL_IN_STATE_DIR/demo-runs.log"
printf 'Demo script ran on %s\n' "$(hostname)"
```

After I called the number and entered the code, I could match the call ID
in `demo-runs.log` to the job in SQLite and see that the script exited
successfully.

## What could you do with it?

Once the call can execute a script, what it does is up to you. Wake a computer,
start a backup, turn on the lights, or trigger some other automation.

You could also record a message after entering the code and pass the audio to
the script. Describe a bug or a feature you want built, have the recording
transcribed, and hand the task to Codex or a similar coding agent. You could
hang up while it works on the code and leaves the changes for you to review.

The code and setup instructions are in
[dial-in-trigger](https://github.com/daltschu22/dial-in-trigger).

Just don't point the finger at me if you get busted in jail doing this!

[activate]: https://github.com/daltschu22/dial-in-trigger/blob/c55a2f4d46619854d846cfc595b11f47c5fd8fcf/dial_in_trigger/web.py#L83-L96
[store]: https://github.com/daltschu22/dial-in-trigger/blob/c55a2f4d46619854d846cfc595b11f47c5fd8fcf/dial_in_trigger/store.py#L73-L92
[worker]: https://github.com/daltschu22/dial-in-trigger/blob/c55a2f4d46619854d846cfc595b11f47c5fd8fcf/dial_in_trigger/worker.py#L45-L75
[demo]: https://github.com/daltschu22/dial-in-trigger/blob/c55a2f4d46619854d846cfc595b11f47c5fd8fcf/scripts/demo.sh
