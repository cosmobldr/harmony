# Your HARMONY guide

Welcome to HARMONY: your local-first assistant for talking, remembering, keeping track of things and exploring your world. The **Guide** button in HARMONY gives you a searchable list of things to try, even when you are offline. This document goes a little further.

## Get going

1. Open the HARMONY folder and run **Launch HARMONY.cmd**. On a new installation, follow the setup steps in the [README](../README.md) first. The voice and local brain each need their setup; some optional features need additional setup.
2. Click **Talk to HARMONY** to start a conversation, or choose **Hands-free · say Harmony** to wait for the wake word. Allow the microphone when asked. Hands-free keeps the microphone active while that mode is on.
3. Talk naturally. If she gets something wrong, correct her and check the confirmation before relying on it.
4. Say **“wait,” “stop” or “Harmony”** while she is speaking to interrupt. You can also use **Interrupt and listen** while she is thinking or speaking. The separate **STOP** button stops work; use **Resume HARMONY** before starting again.

For typed requests, open **System** and use **Ask HARMONY · free on this PC**. The smaller Local command bar supports shortcuts such as `/status` and `/check`.

## Things to try

- **Timers and reminders:** “Set a timer for ten minutes” or “Remind me to call the plumber at 4:30.” Ask “What reminders do I have?” Check the time she confirms.
- **Memory:** “Remember that Sam has soccer on Tuesdays.” Try “What did I say about the plumber?” or “Forget what I told you about the plumber.” The Memory panel shows saved items and provides controls to remove them. Conversation history is a separate optional setting.
- **Weather and research:** “What is the weather in Madison, Wisconsin?” or “Look up the history of Madison.” These requests need the internet and send relevant search terms or place names to the provider.
- **Your desktop:** “Open Calculator,” “Open YouTube” or “What is on my screen?” Desktop and screen tools may need setup and may ask for approval. Screen reading is on request.
- **Work and projects:** Try “Where was I?”, “Add a task” or “We decided to replace the faucet.” Review the Work and Projects panels to confirm what was recorded.
- **Your day:** “What needs me today?” uses optional Google email/calendar access. Connect it in Settings first; the integration is read-only.
- **World view:** Use the **God’s Eye** button after its separate setup. Live layers require a connection and have their own source and availability limits.
- **Deeper research:** “Spiral Time” uses a separate research workflow. See [Spiral Time](SPIRAL-TIME.md) for setup and what it does.

The local model and local voice run on your PC. Optional online lookups, Google, world feeds and other connected services send the information needed for the requested task. HARMONY filters some common secret patterns, but it cannot catch every secret. Avoid putting passwords or keys into questions or web addresses.

## Make the space yours

Use **Float on desktop** at the top of the chamber for the draggable companion. Use **Open chamber** to return. Settings includes the mini orb, voice options, security, connections and **Calm visuals**. The **Activity** panel shows recent work and developer timing; values that have not been measured should not be interpreted as zero.

## If something is not working

- **Nothing hears you:** make sure the voice setup completed, start Talk or Hands-free, and check Windows microphone permissions and the input device.
- **No answer or a long wait:** the local brain or voice may still be loading. Open System to check the local model; a cold start can take longer than a warm request.
- **An online question fails:** check your connection. Some services or features need separate setup; try again later.
- **A feature asks for approval:** read what is being requested and approve only if it matches what you intended.
- **She is still stopped:** wait for shutdown to finish, then use Resume. If shutdown cannot be verified, retry STOP before resuming.
- **You want to check the app:** run **Check brain.cmd** for the local brain or use **Run local check** in HARMONY. Checks can take time and measure different parts of the system.

For the deeper technical picture, see [How HARMONY works](HOW-IT-WORKS.md). Voice model details and limitations are in [Australian voice](AUSTRALIAN-VOICE.md) and [Conversation](CONVERSATION.md).

## Weekly PC review

In Settings, **Weekly PC review** shows Windows Security records and changes to selected startup and installed-app lists. HARMONY checks when she is open, catches up when reopened, and saves the last 20 reports locally. The first check creates a baseline. Ordinary changes are not proof of malware. If a source is unavailable, the report says so and retries later. This is not an antivirus scan and does not cover every persistence location; HARMONY does not remove anything. STOP cancels a review in progress. Restart HARMONY into the updated build to use this feature.

