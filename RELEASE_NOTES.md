# K2 Voice Input v0.2.1 — Standalone Preview

**Author: Andrey Kholinov (2026)**

**License: MIT** — Copyright (c) 2026 Andrey Kholinov. The full license is included in the distribution. This licensing update does not change the executable library code.

Give your SmartForms a voice. This initial public-preview package adds multilingual browser-based dictation to standard Nintex K2 Text Area controls without custom controls, KEDS or additional speech servers.

Download the release ZIP, host `js/k2-voice-input.js` on your web server, and use the supplied Data Label loader. See the README for IIS installation, configuration, browser requirements and troubleshooting.

Includes live transcription, stop/cancel, timer, optional audio waveform, multiple field support, customizable design tokens and optional KEDS theme mapping.

**Important:** Browser speech recognition may process audio externally. This release does not provide on-premises Whisper recognition. Verify compatibility and privacy requirements before production use.
