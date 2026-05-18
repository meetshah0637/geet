# Geet ⚡ — Live Meeting Translator

Real-time speech transcription and translation for **Google Meet**, right inside your browser. Speak in German → read in English, or vice versa — instantly.

## Features

- **Floating overlay** on Google Meet — draggable, minimizable
- **One-click toggle** to start/stop transcription
- **Real-time interim results** appear as you speak
- **DE ↔ EN translation** via MyMemory API (free, no API key needed)
- **Swap languages** instantly with a single click

## MVP Scope

| Feature | Status |
|---|---|
| Microphone transcription (user's own speech) | ✅ |
| German → English | ✅ |
| English → German | ✅ |
| Floating draggable panel on Google Meet | ✅ |
| Meeting audio capture (other participants) | 🔜 Roadmap |

> **Note:** The current MVP transcribes what **you** say (microphone input). Transcribing other participants requires tab-audio capture + a cloud STT service (Whisper API) — planned for v2.

## Installation

### 1. Clone the repo

```bash
git clone https://github.com/meetshah0637/geet.git
cd geet
```

### 2. Generate icons (first time only)

```powershell
powershell -ExecutionPolicy Bypass -File icons/generate-icons.ps1
```

### 3. Load the extension in Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `geet/` folder

### 4. Use it

1. Open [Google Meet](https://meet.google.com) and join a meeting
2. The **Geet panel** appears in the bottom-right corner
3. Click **Start Transcribing** and allow microphone access
4. Speak — your words are transcribed and translated in real-time
5. Use the **⇄** button to swap DE ↔ EN direction

## Tech Stack

| Layer | Technology |
|---|---|
| Extension | Chrome MV3 content script |
| Speech | Web Speech API (`webkitSpeechRecognition`) |
| Translation | [MyMemory API](https://mymemory.translated.net/) (free tier: 10k words/day) |
| UI | Vanilla JS + CSS (no frameworks) |

## Roadmap

- [ ] Tab-audio capture → transcribe other participants
- [ ] Whisper API integration for offline/high-accuracy STT
- [ ] On-screen captions overlay on the meeting video
- [ ] Support more language pairs (ES, FR, HI…)
- [ ] Copy-to-clipboard button for transcripts
- [ ] Session transcript export (PDF / TXT)

## License

MIT
