<h1 align="center">K2 Voice Input</h1>

<p align="center"><strong>Give your SmartForms a voice.</strong></p>

<p align="center">
  <a href="https://github.com/andreikholinov/K2VoiceInput/releases"><img src="https://img.shields.io/badge/Version-0.2.1-8439A6" alt="Version 0.2.1"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Platform-Nintex_K2-8439A6" alt="Nintex K2">
  <img src="https://img.shields.io/badge/JavaScript-Standalone-F7DF1E" alt="Standalone JavaScript">
  <a href="https://github.com/andreikholinov/K2VoiceInput/releases"><img src="https://img.shields.io/github/downloads/andreikholinov/K2VoiceInput/total?color=8439A6&amp;logo=github" alt="Total release asset downloads"></a>
</p>

<p align="center">
  <a href="https://github.com/andreikholinov/K2VoiceInput/releases/download/v0.2.1-mit/K2VoiceInput_v0.2.1_MIT.zip"><img src="https://img.shields.io/badge/DOWNLOAD-K2_VOICE_INPUT-8439A6?style=for-the-badge&amp;logo=github&amp;logoColor=white" alt="Download K2 Voice Input v0.2.1 ZIP"></a>
</p>

<p align="center">Free &amp; Open Source · MIT License · v0.2.1 Preview</p>
<p align="center">
  <a href="https://github.com/andreikholinov/K2VoiceInput/releases">All Releases</a>
  · <a href="#quick-start">Installation Guide</a>
  · <a href="https://github.com/andreikholinov/K2VoiceInput/issues">Report an Issue</a>
</p>

<hr>

K2 Voice Input adds multilingual speech-to-text dictation to an existing, standard Nintex K2 SmartForms Text Area. Users can speak instead of typing, review the result, and continue using the form as usual. It is a lightweight, independent JavaScript extension, not a custom K2 control.

**Author: Andrey Kholinov (2026)**

## Features

- Start, stop and cancel voice dictation with a microphone button.
- Live transcription inside the Text Area, or an optional separate preview.
- Append to existing text or replace it after a successful transcription.
- Live audio waveform (when microphone access supports a separate audio stream) and recording timer.
- English (US/UK), Arabic (Saudi Arabia), Russian, German and French language selection. Actual recognition support depends on the browser and its speech service.
- Light and dark appearance, configurable CSS design tokens and optional KEDS integration.
- Multiple voice-enabled Text Areas on one form, with one active dictation per browser document.
- Standard DOM `input` and `change` events on final text insertion.

No KEDS installation, additional JavaScript dependency, SmartObject, database change or K2 Intelligence module is required. The library embeds its own CSS and uses the browser's speech recognition service.

## Requirements

- Nintex K2 SmartForms with a standard Text Area and a Literal-enabled Data Label on the same View.
- A compatible browser with `SpeechRecognition` or `webkitSpeechRecognition`. Chrome and Edge have been exercised in development, but availability can vary with the browser version, operating system, enterprise policies and network.
- HTTPS with a trusted certificate, or another browser-recognized secure context; permission to access the microphone.
- An IIS or other static web host accessible from the SmartForms Runtime. Same-origin hosting is recommended.
- Site security policies must permit the Data Label script, the external JavaScript file and the library's injected CSS. Embedded forms may also be subject to microphone permissions policies.

> **Privacy notice:** The browser's speech recognition implementation may send audio to an external recognition service and may require internet access. This release does not guarantee offline or on-premises speech processing. The library does not save an audio file or log the transcript itself; this does not describe the browser provider's handling of audio. Use synthetic data until your organization approves the speech service. Do not weaken site security policies merely to enable this extension.

## Quick start

### 1. Host the library

Download the repository or release ZIP and extract it. On the K2 web server, create the following directory structure and copy `js/k2-voice-input.js` to the public static directory shown below. Keep the `LICENSE` file alongside the distributed JavaScript to retain the copyright and permission notice:

```text
C:\K2Extensions\K2VoiceInput\js\k2-voice-input.js
```

In IIS Manager, expand **Sites**, locate the website that serves K2 Runtime, right-click it and choose **Add Virtual Directory...**.

| IIS setting | Value |
| --- | --- |
| Alias | `K2Extensions` |
| Physical path | `C:\K2Extensions` |

Ensure static content is enabled and the identity serving requests has read access. Keep write access restricted to authorized deployment administrators. Directory browsing is not needed. Do not change the K2 website's authentication settings globally. No new application pool or IIS restart is normally required.

Open the following URL in the same browser and security context used for SmartForms, substituting your actual K2 hostname:

```text
https://YOUR-K2-HOST/K2Extensions/K2VoiceInput/js/k2-voice-input.js
```

The response should be HTTP 200 and contain JavaScript, not a sign-in page. If a different directory or host is used, update the `url` in the loader below. In a load-balanced deployment, serve the same library version from all relevant web nodes or a shared static host.

### 2. Configure your K2 View

1. Open an existing View containing a standard Text Area, or create a test View.
2. Set the Text Area's **Name** to `Comments Text Area` for this example (or use its existing name).
3. Add a standard Data Label on the same View, named `Mic_DataLabel`.
4. Enable **Literal**, keep the Data Label available in Runtime, and paste the complete contents of [`examples/DataLabel.txt`](examples/DataLabel.txt) into its **Text** property, including the script tags.
5. Set `controlName` and `dataLabelName` in the loader to match your actual control names. These are K2 control names, not the visible field captions.
6. Save and check in the View as appropriate, open the Runtime form and allow microphone access when prompted. Click the microphone, speak, stop dictation, review and save using the existing form actions.

No additional `Changed → Transfer Data` rule is required for voice input. Existing save rules and SmartObject mappings remain in place. Validate them in your own form before relying on the extension in production.

### 3. Configure the loader

The full loader is supplied in `examples/DataLabel.txt`; edit its URL and configuration block. The following is the configuration portion, not the entire loader:

```javascript
var config = {
    controlName: "Comments Text Area",
    dataLabelName: "Mic_DataLabel",
    provider: "browser",
    defaultLanguage: "en-US",
    appendText: true,
    liveInTextArea: true,
    showWaveform: true,
    designSystem: "standalone",
    theme: "auto"
};
```

`standalone` is deliberately selected in the example so that no KEDS installation is assumed. The library loads only once per document using the supplied loader.

## Configuration reference

| Option | Library default | Purpose |
| --- | --- | --- |
| `controlName` | `Comments Text Area` | Exact name of target Text Area |
| `dataLabelName` | `Mic_DataLabel` | Exact name of the loader Data Label |
| `viewName` | `null` | Optional exact Runtime `.panel[name]` value to disambiguate repeated names, e.g. `Example View Area Item` |
| `provider` | `browser` | Only implemented provider in this release |
| `defaultLanguage` | `en-US` | Language selected on initialization |
| `appendText` | `true` | Append text on commit; `false` replaces it |
| `liveInTextArea` | `true` | Display interim recognition in the field; `false` displays separate preview |
| `showWaveform` | `true` | Enable the optional additional microphone stream for the waveform |
| `designSystem` | `auto` | `auto`, `standalone`, `keds`, or `custom` |
| `theme` | `auto` | `auto`, `light`, or `dark` |
| `tokens` | `null` | Optional object containing visual overrides |
| `accentColor` | `null` | Optional primary color override |
| `debug` | `true` | Diagnostic logging, without transcript content |

Supported language settings: `en-US`, `en-GB`, `ar-SA`, `ru-RU`, `de-DE`, `fr-FR`. Automatic language detection is not implemented.

### Live vs. preview mode

In live mode the field is temporarily read-only while interim text is displayed. On successful completion, confirmed text is inserted and the library dispatches `input` and `change`. Cancel restores the original value in normal operation. Interim text may be read by code that accesses the DOM directly even before those events fire. Therefore **stop or cancel dictation before saving or submitting the form**. The standalone library does not automatically disable your application's submit buttons. For forms with autosave or readiness checks, prefer `liveInTextArea: false` or implement application-specific submission protection. This library is not a server-side validation mechanism.

### Multiple fields

For a second Text Area, add another Literal Data Label to the same View and paste the same full loader with a different `controlName` and `dataLabelName`. Ensure names identify one target unambiguously; use `viewName` if necessary. Each field has its own interface. Only one recognition session can run at a time in the same document (not across tabs or frames).

### Custom appearance (no KEDS required)

Set the following properties in the loader's configuration object:

```javascript
designSystem: "custom",
theme: "light",
tokens: {
    colorPrimary: "#18765B",
    colorOnPrimary: "#FFFFFF",
    radius: "16px",
    radiusButton: "10px",
    micSize: "44px"
}
```

Additional token keys: `surface`, `surfaceSecondary`, `textPrimary`, `textSecondary`, `border`, `colorSuccess`, `colorError`, `colorRecording`, `colorOnRecording`, `shadow`, `fontFamily`, `fontSize`, `spacing`, `focusRing`. You may also set corresponding `--k2vi-*` CSS variables on an ancestor. In standalone mode, `theme: "auto"` follows the browser/OS color preference.

### Optional KEDS integration

If you already use KEDS, the generic [`examples/DataLabel-KEDS.txt`](examples/DataLabel-KEDS.txt) demonstrates an explicit mapping to KEDS CSS tokens, adapted from a tested application integration. It contains no application-specific names or assets. Change the control names and verify the mappings in your KEDS version. The explicit mapping includes `--x-button-primary-bg`, `--x-bg-surface`, `--x-label-text` and related tokens. KEDS itself is not distributed here. No KEDS files need to be changed to try this example.

## JavaScript API

Once the library is loaded:

```javascript
K2VoiceInput.init({
    controlName: "Comments Text Area",
    dataLabelName: "Mic_DataLabel",
    designSystem: "standalone"
}).then(function (instance) {
    console.log("Voice input initialized");
});
```

- `K2VoiceInput.version` — current library version.
- `init(options)` — returns a Promise resolving to `{target, element, destroy}`. Initialization on the same textarea returns the existing instance; destroy it first to change its configuration.
- `destroy(textareaElement)` — removes a particular instance.
- `destroyAll()` — removes all mounted instances in the current document.

The library observes DOM removal and cleans up resources. If K2 recreates the View, rerun the loader. Only standard Text Area controls are in scope.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Library URL returns 404 | IIS virtual directory, physical path, website binding and filename |
| HTTP 401/403 | Static file permissions and existing site authentication |
| HTTP 404.3 | Static Content feature and `.js` MIME mapping |
| No microphone panel | Data Label Literal property, visibility, exact control names, browser console and network requests |
| Version mismatch | Ensure the served file is v0.2.1, then reload with cache disabled |
| Microphone disabled | Browser support, secure context, permission and enterprise policies |
| Recognition network error | Speech provider availability and approved network access |
| Waveform fails or causes a conflict | Set `showWaveform: false` and retry |
| Text not saved by form | Stop dictation, inspect the actual form's rules, and validate its submit mapping |
| KEDS colors do not follow theme | Try the optional explicit KEDS mapping and inspect actual inherited CSS tokens |

Useful console check after the loader runs:

```javascript
window.K2VoiceInput && window.K2VoiceInput.version
```

Expected result: `"0.2.1"`.

## Validation and limitations

Development testing has included Chrome and Edge dictation, the standard K2 Text Area, Changed/Transfer Data behavior, IIS-hosted loading, and live transcription. The maintainer has also confirmed light/dark and alternative KEDS themes in an Insurance Claims demo using an explicit token mapping. These observations are not a comprehensive browser or K2 version certification. The packaged JS retains the same executable code as that deployment; only the author and license header has been updated. Mobile browsers, alternate K2 releases, accessibility and production-specific validation require additional testing.

The integration uses SmartForms DOM conventions, which can change across K2 releases. This is an independent extension, not a built-in Nintex control or a vendor-certified solution. Whisper, local speech processing, automatic language detection and AI text improvement are future work, not features of this version.

## Roadmap

- Local speech recognition provider using Whisper.
- Automatic language detection.
- Optional K2 Intelligence text improvement, translation and summarization.

## Licensing and support

K2 Voice Input is released under the [MIT License](LICENSE). Copyright (c) 2026 Andrey Kholinov. You may use, modify and redistribute the software, including commercially, provided that the copyright and permission notices are retained in copies or substantial portions of the software. The software is provided as is, without warranty. The license applies to this project, not to Nintex K2, KEDS or third-party products or trademarks. Nintex and K2 are referenced only to identify the compatible platform.

Report reproducible issues through the repository's Issues page. Include the K2 version, browser, relevant configuration and sanitized console output. Do not attach confidential claim data, transcripts or recordings.
