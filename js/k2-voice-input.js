/*!
 * K2 Voice Input | v0.2.1
 * Author: Andrey Kholinov
 * Copyright (c) 2026 Andrey Kholinov
 * SPDX-License-Identifier: MIT
 * Licensed under the MIT License. See LICENSE.
 */
(function () {
    "use strict";

    if (window.K2VoiceInput && window.K2VoiceInput.version === "0.2.1") return;
    var defaults = {
        controlName: "Comments Text Area",
        dataLabelName: "Mic_DataLabel",
        defaultLanguage: "en-US",
        appendText: true,
        liveInTextArea: true,
        showWaveform: true,
        theme: "auto",
        designSystem: "auto",
        provider: "browser",
        viewName: null,
        tokens: null,
        accentColor: null,
        debug: true
    };

    var languages = [
        ["en-US", "English (US)"], ["en-GB", "English (UK)"],
        ["ar-SA", "العربية (Saudi Arabia)"], ["ru-RU", "Русский"],
        ["de-DE", "Deutsch"], ["fr-FR", "Français"]
    ];
    var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    var AudioContextClass = window.AudioContext || window.webkitAudioContext;
    var setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    var styleId = "k2vi-v021-style";
    var instances = new Map();
    var activeOwner = null;
    var tokenNames = {
        colorPrimary: "color-primary", colorOnPrimary: "color-on-primary",
        surface: "surface", surfaceSecondary: "surface-secondary",
        textPrimary: "text-primary", textSecondary: "text-secondary",
        border: "border", radius: "radius", radiusButton: "radius-button",
        colorSuccess: "color-success", colorError: "color-error", colorRecording: "color-recording",
        colorOnRecording: "color-on-recording", shadow: "shadow", fontFamily: "font-family", fontSize: "font-size",
        spacing: "spacing", micSize: "mic-size", focusRing: "focus-ring"
    };
    var themeAttrs = ["data-keds-mode", "data-keds-appearance", "data-k2ux-theme", "data-7x-theme"];
    var media = window.matchMedia("(prefers-color-scheme: dark)");
    function themeInfo(target) {
        var mode = null, found = false;
        for (var n = target; n; n = n.parentElement) {
            themeAttrs.forEach(function (attr) {
                if (n.hasAttribute(attr)) {
                    found = true;
                    var value = n.getAttribute(attr);
                    if (!mode && /^(dark|light)$/i.test(value)) mode = value.toLowerCase();
                }
            });
            if (!mode && n.classList.contains("k2-theme-dark")) { mode = "dark"; found = true; }
            if (!mode && n.classList.contains("k2-theme-light")) { mode = "light"; found = true; }
        }
        var css = getComputedStyle(target);
        if (["--keds-color-primary", "--keds-brand-primary", "--keds-surface-primary", "--k2ux-primary", "--x-accent"].some(function (key) { return css.getPropertyValue(key).trim(); })) found = true;
        return {found:found, mode:mode};
    }
    function applyTheme(toolbar, target, config) {
        var info = themeInfo(target);
        var design = config.designSystem === "auto" ? (info.found ? "keds" : "standalone") : config.designSystem;
        var mode = config.theme === "auto" ? (design === "keds" && info.mode ? info.mode : (media.matches ? "dark" : "light")) : config.theme;
        if (toolbar.dataset.designSystem !== design) toolbar.dataset.designSystem = design;
        if (toolbar.dataset.theme !== mode) toolbar.dataset.theme = mode;
    }



    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    function makeIcon(kind) {
        var ns = "http://www.w3.org/2000/svg";
        var svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", "21");
        svg.setAttribute("height", "21");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.8");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
        svg.setAttribute("aria-hidden", "true");
        var path = document.createElementNS(ns, "path");
        path.setAttribute("d", kind === "stop" ? "M7 7h10v10H7z" : "M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 10v2a7 7 0 0 0 14 0v-2 M12 19v3 M9 22h6");
        if (kind === "stop") path.setAttribute("fill", "currentColor");
        svg.appendChild(path);
        return svg;
    }

    function installCSS() {
        if (document.getElementById(styleId)) return;
        var style = el("style");
        style.id = styleId;
        style.textContent = [
            '.k2vi-cell{display:flex!important;flex-direction:column!important;align-items:stretch!important;min-width:0}',
            '.k2vi{--vi-default-bg:#fff;--vi-default-fg:#273244;--vi-default-muted:#64748b;--vi-default-line:#dce2e9;--vi-default-soft:#f5f7fa;--vi-default-error:#b91c1c;--vi-default-ok:#16803c;--vi-default-recording:#dc2626;--vi-accent:var(--k2vi-color-primary,#8439A6);--vi-bg:var(--k2vi-surface,var(--vi-default-bg));--vi-fg:var(--k2vi-text-primary,var(--vi-default-fg));--vi-muted:var(--k2vi-text-secondary,var(--vi-default-muted));--vi-line:var(--k2vi-border,var(--vi-default-line));--vi-soft:var(--k2vi-surface-secondary,var(--vi-default-soft));--vi-danger:var(--k2vi-color-error,var(--vi-default-error));--vi-ok:var(--k2vi-color-success,var(--vi-default-ok));--vi-recording:var(--k2vi-color-recording,var(--vi-default-recording));box-sizing:border-box;width:100%;margin:8px 0 4px;padding:var(--k2vi-spacing,10px 12px);background:var(--vi-bg);color:var(--vi-fg);border:1px solid var(--vi-line);border-radius:var(--k2vi-radius,12px);font-family:var(--k2vi-font-family,inherit);font-size:var(--k2vi-font-size,13px);line-height:1.4;min-width:0;color-scheme:light}',
            '.k2vi[data-theme="dark"]{--vi-default-bg:#20232a;--vi-default-fg:#edf0f4;--vi-default-muted:#aeb9ca;--vi-default-line:#444b58;--vi-default-soft:#2a303a;--vi-default-error:#ff8585;--vi-default-ok:#80d7a0;--vi-default-recording:#b91c1c;color-scheme:dark}',
            '.k2vi[data-design-system="keds"]{--vi-accent:var(--k2vi-color-primary,var(--keds-color-primary,var(--keds-brand-primary,var(--k2ux-primary,var(--x-accent,#8439A6)))));--vi-bg:var(--k2vi-surface,var(--keds-surface-primary,var(--k2ux-surface,var(--x-input-bg,var(--vi-default-bg)))));--vi-fg:var(--k2vi-text-primary,var(--keds-text-primary,var(--k2ux-text,var(--x-input-text,var(--vi-default-fg)))));--vi-muted:var(--k2vi-text-secondary,var(--keds-text-secondary,var(--k2ux-muted,var(--vi-default-muted))));--vi-line:var(--k2vi-border,var(--keds-border-default,var(--k2ux-border,var(--x-border-default,var(--vi-default-line)))));--vi-soft:var(--k2vi-surface-secondary,var(--keds-surface-secondary,var(--vi-default-soft)));--vi-ok:var(--k2vi-color-success,var(--keds-color-success,var(--vi-default-ok)));--vi-danger:var(--k2vi-color-error,var(--keds-color-error,var(--vi-default-error)));border-radius:var(--k2vi-radius,var(--keds-radius-md,12px));font-family:var(--k2vi-font-family,var(--keds-font-family,inherit))}',
            '.k2vi [hidden]{display:none!important}',
            '.k2vi-main{display:flex;align-items:center;gap:12px;flex-wrap:wrap;min-width:0}',
            '.k2vi button,.k2vi select{box-sizing:border-box;font:inherit;min-height:36px;cursor:pointer;margin:0;line-height:1.2}',
            '.k2vi button:focus-visible,.k2vi select:focus-visible{outline:2px solid var(--k2vi-focus-ring,var(--vi-accent));outline-offset:3px}',
            '.k2vi button:disabled,.k2vi select:disabled{cursor:default;opacity:.5}',
            '.k2vi .k2vi-mic{display:inline-flex;align-items:center;justify-content:center;flex:0 0 var(--k2vi-mic-size,44px);width:var(--k2vi-mic-size,44px);height:var(--k2vi-mic-size,44px);min-height:var(--k2vi-mic-size,44px);padding:0;border:0;border-radius:50%;background:var(--vi-accent);color:var(--k2vi-color-on-primary,#fff);box-shadow:var(--k2vi-shadow,0 2px 8px rgba(0,0,0,.10))}',
            '.k2vi[data-state="listening"] .k2vi-mic{background:var(--vi-recording);color:var(--k2vi-color-on-recording,#fff);box-shadow:0 0 0 4px rgba(220,38,38,.12)}',
            '.k2vi-copy{flex:1 1 130px;min-width:0}',
            '.k2vi-title{font-weight:650;color:var(--vi-fg);font-size:inherit}',
            '.k2vi-status{color:var(--vi-muted);font-size:12px;overflow-wrap:anywhere}',
            '.k2vi-status[data-tone="error"]{color:var(--vi-danger)}',
            '.k2vi-status[data-tone="success"]{color:var(--vi-ok)}',
            '.k2vi select,.k2vi .k2vi-cancel{max-width:100%;border:1px solid var(--vi-line);border-radius:var(--k2vi-radius-button,8px);background:var(--vi-bg);color:var(--vi-fg);padding:7px 10px}',
            '.k2vi-clock{font-variant-numeric:tabular-nums;color:var(--vi-muted);font-size:12px;min-width:38px;text-align:center}',
            '.k2vi-wave{height:34px;flex:1 1 100px;max-width:180px;min-width:85px;display:flex;align-items:center;justify-content:center;gap:3px;overflow:hidden}',
            '.k2vi-wave span{width:3px;flex:1 1 3px;max-width:4px;height:3px;border-radius:4px;background:var(--vi-recording);opacity:.8}',
            '.k2vi-preview{margin-top:10px;padding:10px 12px;border-radius:8px;background:var(--vi-soft);white-space:pre-wrap;overflow-wrap:anywhere;max-height:160px;overflow:auto;text-align:start}',
            '@media(max-width:600px){.k2vi{padding:9px}.k2vi-main{gap:8px}.k2vi-wave{flex:1 1 90px;max-width:120px}.k2vi select{max-width:100%;flex:1 1 auto}}'
        ].join('\n');
        document.head.appendChild(style);
    }

    function mount(config, host, target) {
        if (instances.has(target)) return instances.get(target);
        function log(message, detail) {
            if (config.debug) console.log("[K2 Voice Input v0.2.1]", message, detail || "");
        }
        installCSS();
        var cell = target.closest('[layouttype="cell"]');
        var wrapper = target.closest(".input-control");
        var toolbar = el("div", "k2vi");
        if (config.accentColor) toolbar.style.setProperty("--k2vi-color-primary", config.accentColor);
        Object.keys(config.tokens || {}).forEach(function (key) {
            if (tokenNames[key]) toolbar.style.setProperty("--k2vi-" + tokenNames[key], String(config.tokens[key]));
        });
        toolbar.setAttribute("role", "group");
        toolbar.setAttribute("aria-label", "Voice input");
        var main = el("div", "k2vi-main");
        var mic = el("button", "k2vi-mic");
        mic.type = "button";
        var copy = el("div", "k2vi-copy");
        var title = el("div", "k2vi-title", "Voice input");
        var status = el("div", "k2vi-status", "Click the microphone to dictate");
        status.setAttribute("role", "status");
        copy.appendChild(title);
        copy.appendChild(status);
        var wave = el("div", "k2vi-wave");
        wave.setAttribute("aria-hidden", "true");
        var bars = [];
        for (var b = 0; b !== 22; b++) {
            var bar = el("span");
            wave.appendChild(bar);
            bars.push(bar);
        }
        var clock = el("span", "k2vi-clock", "00:00");
        var language = el("select");
        language.setAttribute("aria-label", "Dictation language");
        languages.forEach(function (item) {
            var option = el("option", "", item[1]);
            option.value = item[0];
            language.appendChild(option);
        });
        language.value = config.defaultLanguage;
        if (!language.value) language.selectedIndex = 0;
        var cancel = el("button", "k2vi-cancel", "Cancel");
        cancel.type = "button";
        cancel.title = "Discard current dictation";
        var preview = el("div", "k2vi-preview");
        preview.dir = "auto";
        preview.setAttribute("aria-label", "Transcription preview");
        preview.hidden = true;
        [mic, copy, wave, clock, language, cancel].forEach(function (n) { main.appendChild(n); });
        toolbar.appendChild(main);
        toolbar.appendChild(preview);
        var ownsCellClass = false;
        if (cell && wrapper && wrapper.parentNode === cell) {
            ownsCellClass = !cell.classList.contains("k2vi-cell");
            cell.classList.add("k2vi-cell");
            wrapper.insertAdjacentElement("afterend", toolbar);
        } else {
            host.insertAdjacentElement("afterend", toolbar);
        }

        applyTheme(toolbar, target, config);
        var themeObserver = new MutationObserver(function (records) { if (target.isConnected && records.some(function (record) { return record.target.contains(target); })) applyTheme(toolbar, target, config); });
        themeObserver.observe(document.documentElement, {subtree:true, attributes:true, attributeFilter:themeAttrs.concat(["class", "style"])});
        function onThemeChange() { if (target.isConnected) applyTheme(toolbar, target, config); }
        media.addEventListener("change", onThemeChange);
        var session = null;
        var state = "idle";
        var disposed = false;
        var available = Boolean(Recognition && window.isSecureContext);
        var observer = null;

        function setStatus(message, tone) {
            status.textContent = message;
            status.dataset.tone = tone || "normal";
        }
        function editable() { return target.isConnected && !target.disabled && !target.readOnly; }
        function render(next) {
            state = next;
            toolbar.dataset.state = state;
            var listening = state === "listening";
            var active = state !== "idle";
            mic.replaceChildren(makeIcon(listening ? "stop" : "mic"));
            mic.title = listening ? "Stop and insert text" : "Start dictation";
            mic.setAttribute("aria-label", mic.title);
            mic.disabled = !available || state === "starting" || state === "stopping" || state === "cancelling" || (!active && !editable());
            language.disabled = active || !available;
            cancel.hidden = !active;
            cancel.disabled = state === "cancelling";
            wave.hidden = !listening || !config.showWaveform || !session || !session.meterReady;
            clock.hidden = !active;
            title.textContent = listening ? "Listening…" : state === "starting" ? "Connecting…" : state === "stopping" ? "Processing…" : state === "cancelling" ? "Cancelling…" : "Voice input";
        }
        function combined(base, text) {
            if (!text) return base;
            return config.appendText && base.trim() ? base + (base.endsWith("\n") ? "" : "\n") + text : text;
        }
        function tick(s) {
            var seconds = Math.floor((Date.now() - s.startedAt) / 1000);
            clock.textContent = String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
        }
        function stopTracks(stream) {
            if (stream) stream.getTracks().forEach(function (track) { track.stop(); });
        }
        function closeMeter(s) {
            if (s.frame) cancelAnimationFrame(s.frame);
            s.frame = 0;
            stopTracks(s.stream);
            s.stream = null;
            if (s.audio) {
                try { s.audio.close().catch(function () {}); } catch (ignore) {}
                s.audio = null;
            }
            s.meterReady = false;
            wave.hidden = true;
            bars.forEach(function (bar) { bar.style.height = "3px"; });
        }
        function meterAllowed(s) { return !disposed && session === s && (state === "starting" || state === "listening"); }
        function startMeter(s) {
            if (!config.showWaveform || !AudioContextClass || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
            var audio;
            try {
                audio = new AudioContextClass();
                s.audio = audio;
                audio.resume().catch(function () {});
                navigator.mediaDevices.getUserMedia({audio:true}).then(function (stream) {
                    if (!meterAllowed(s)) { stopTracks(stream); return; }
                    s.stream = stream;
                    var analyser = audio.createAnalyser();
                    analyser.fftSize = 1024;
                    var source = audio.createMediaStreamSource(stream);
                    source.connect(analyser);
                    var buffer = new Uint8Array(analyser.fftSize);
                    var smooth = bars.map(function () { return 3; });
                    s.meterReady = true;
                    if (state === "listening") wave.hidden = false;
                    function draw() {
                        if (!meterAllowed(s)) return;
                        analyser.getByteTimeDomainData(buffer);
                        var step = Math.floor(buffer.length / bars.length);
                        bars.forEach(function (bar, i) {
                            var sum = 0;
                            for (var j = 0; j !== step; j++) {
                                var sample = (buffer[i * step + j] - 128) / 128;
                                sum += sample * sample;
                            }
                            var level = Math.sqrt(sum / step);
                            var height = Math.min(32, 3 + level * 100);
                            smooth[i] = smooth[i] * 0.65 + height * 0.35;
                            bar.style.height = smooth[i].toFixed(1) + "px";
                        });
                        s.frame = requestAnimationFrame(draw);
                    }
                    draw();
                }).catch(function (error) {
                    if (session === s) { closeMeter(s); log("Waveform unavailable; dictation can continue", error.name); }
                });
            } catch (error) {
                closeMeter(s);
                log("Waveform unavailable", error.name);
            }
        }
        function restoreLive(s) {
            if (!s.live) return;
            if (target.isConnected && target.value === s.lastRendered) setter.call(target, s.base);
            if (target.isConnected) target.readOnly = s.originalReadOnly;
        }
        function finish(s) {
            if (session !== s) return;
            session = null;
            if (activeOwner === target) activeOwner = null;
            clearTimeout(s.watchdog);
            clearInterval(s.ticker);
            closeMeter(s);
            s.rec.onstart = s.rec.onresult = s.rec.onerror = s.rec.onend = null;
            restoreLive(s);
            render("idle");
            preview.hidden = true;
            preview.textContent = "";
            if (disposed) return;
            if (s.cancelled) {
                setStatus("Dictation cancelled. Text unchanged.");
                return;
            }
            var text = s.finalText.trim();
            if (text && editable()) {
                var value = combined(target.value, text);
                setter.call(target, value);
                target.dispatchEvent(new Event("input", {bubbles:true}));
                target.dispatchEvent(new Event("change", {bubbles:true}));
                setStatus(s.error ? s.error + " Confirmed text inserted." : "Dictation completed", s.error ? "error" : "success");
                log("Confirmed text inserted into Text Area");
            } else if (text) {
                preview.textContent = text;
                preview.hidden = false;
                setStatus("Field unavailable. Copy the recognized text below.", "error");
            } else {
                setStatus(s.error || "No confirmed text recognized. Please try again.", s.error ? "error" : "normal");
                if (s.interimText) {
                    preview.textContent = s.interimText;
                    preview.hidden = false;
                }
            }
        }
        function watchdog(s, ms, message) {
            clearTimeout(s.watchdog);
            s.watchdog = setTimeout(function () {
                if (session !== s) return;
                if (!s.cancelled) s.error = s.error || message;
                try { s.rec.abort(); } catch (ignore) {}
                finish(s);
            }, ms);
        }
        function start() {
            if (disposed || session || !available || !editable()) return;
            if (activeOwner && activeOwner !== target) { setStatus("Another voice field is active. Stop or cancel it first.", "error"); return; }
            var rec;
            try { rec = new Recognition(); } catch (error) { setStatus(error.message, "error"); return; }
            var s = {rec:rec, base:target.value, live:config.liveInTextArea, originalReadOnly:target.readOnly, lastRendered:target.value, finalText:"", interimText:"", error:"", cancelled:false, startedAt:Date.now(), stream:null, audio:null, frame:0, meterReady:false};
            session = s;
            activeOwner = target;
            preview.hidden = true;
            preview.textContent = "";
            if (s.live) target.readOnly = true;
            clock.textContent = "00:00";
            rec.lang = language.value;
            rec.continuous = true;
            rec.interimResults = true;
            rec.maxAlternatives = 1;
            rec.onstart = function () {
                if (session !== s || s.cancelled) return;
                clearTimeout(s.watchdog);
                s.startedAt = Date.now();
                s.ticker = setInterval(function () { tick(s); }, 250);
                render("listening");
                setStatus("Speak now · click Stop to insert");
                log("Recognition started", rec.lang);
            };
            rec.onresult = function (event) {
                if (session !== s || s.cancelled) return;
                var confirmed = [];
                var interim = [];
                Array.from(event.results).forEach(function (result) {
                    var value = result[0].transcript.trim();
                    if (value) (result.isFinal ? confirmed : interim).push(value);
                });
                s.finalText = confirmed.join(" ");
                s.interimText = interim.join(" ");
                var text = [s.finalText, s.interimText].filter(Boolean).join(" ");
                if (s.live && target.isConnected && target.value === s.lastRendered) {
                    s.lastRendered = combined(s.base, text);
                    setter.call(target, s.lastRendered);
                    preview.hidden = true;
                } else {
                    preview.textContent = text;
                    preview.hidden = !text;
                }
            };
            rec.onerror = function (event) {
                if (session !== s || s.cancelled) return;
                var messages = {"not-allowed":"Microphone access denied.","service-not-allowed":"Speech service unavailable.","audio-capture":"Microphone unavailable.","network":"Speech recognition network error.","no-speech":"No speech detected.","language-not-supported":"Language not supported.","aborted":"Recognition aborted."};
                s.error = messages[event.error] || "Recognition error: " + event.error;
                setStatus(s.error, "error");
                closeMeter(s);
                render("stopping");
                watchdog(s, 4000, s.error);
                log("Recognition error", event.error);
            };
            rec.onend = function () { finish(s); };
            render("starting");
            setStatus("Waiting for microphone and speech service…");
            try {
                watchdog(s, 30000, "Speech service did not start.");
                rec.start();
                if (meterAllowed(s)) startMeter(s);
            } catch (error) {
                s.error = error.message || "Could not start recognition.";
                finish(s);
            }
        }
        function stop() {
            var s = session;
            if (!s || state !== "listening") return;
            render("stopping");
            closeMeter(s);
            clearInterval(s.ticker);
            setStatus("Waiting for the final transcript…");
            watchdog(s, 12000, "Speech service timed out.");
            try { s.rec.stop(); } catch (error) { s.error = error.message; try { s.rec.abort(); } catch (ignore) {} finish(s); }
        }
        function abort() {
            var s = session;
            if (!s || s.cancelled) return;
            s.cancelled = true;
            render("cancelling");
            closeMeter(s);
            clearInterval(s.ticker);
            setStatus("Discarding current dictation…");
            watchdog(s, 3000, "");
            try { s.rec.abort(); } catch (ignore) { finish(s); }
        }
        function onMic(event) {
            event.preventDefault();
            event.stopPropagation();
            if (state === "idle") start();
            else if (state === "listening") stop();
        }
        function onCancel(event) {
            event.preventDefault();
            event.stopPropagation();
            abort();
        }
        function onPageHide(event) { if (event.persisted) abort(); else dispose(); }
        function dispose() {
            if (disposed) return;
            disposed = true;
            if (observer) observer.disconnect();
            themeObserver.disconnect();
            media.removeEventListener("change", onThemeChange);
            window.removeEventListener("pagehide", onPageHide);
            if (session) {
                var s = session;
                s.cancelled = true;
                try { s.rec.abort(); } catch (ignore) {}
                finish(s);
            }
            toolbar.remove();
            if (ownsCellClass && cell) cell.classList.remove("k2vi-cell");
            instances.delete(target);
        }
        mic.addEventListener("click", onMic);
        cancel.addEventListener("click", onCancel);
        window.addEventListener("pagehide", onPageHide);
        var instance = {target:target, element:toolbar, destroy:dispose};
        instances.set(target, instance);
        observer = new MutationObserver(function () {
            if (!target.isConnected || !toolbar.isConnected || !host.isConnected) { dispose(); return; }
            if (state === "idle") mic.disabled = !available || !editable();
            if (session && target.disabled) abort();
        });
        observer.observe(target, {attributes:true,attributeFilter:["disabled","readonly"]});
        observer.observe(document.body, {childList:true,subtree:true});
        render("idle");
        if (!Recognition) setStatus("Speech recognition is not supported by this browser.", "error");
        else if (!window.isSecureContext) setStatus("Voice input requires HTTPS.", "error");
        else log("Initialized successfully", config.controlName);
        return instance;
    }
    function resolve(config) {
        var hosts = Array.from(document.querySelectorAll('[name]')).filter(function (n) {
            if (n.getAttribute("name") !== config.dataLabelName) return false;
            if (!config.viewName) return true;
            var view = n.closest(".view");
            return view && Array.from(view.querySelectorAll(".panel[name]")).some(function (p) { return p.closest(".view") === view && p.getAttribute("name") === config.viewName; });
        });
        var pairs = [];
        hosts.forEach(function (host) {
            var view = host.closest(".view") || document;
            Array.from(view.querySelectorAll("textarea[name]")).forEach(function (target) {
                if (target.name === config.controlName && (target.closest(".view") || document) === view && !pairs.some(function (p) { return p.target === target; })) pairs.push({host:host,target:target});
            });
        });
        if (pairs.length > 1) throw new Error("Ambiguous target; set unique dataLabelName, controlName or viewName.");
        return pairs[0];
    }
    function init(options) {
        var config = Object.assign({}, defaults, options || {});
        if (config.provider !== "browser") return Promise.reject(new Error("Only the browser provider is implemented in v0.2.1."));
        if (["auto","standalone","keds","custom"].indexOf(config.designSystem) === -1 || ["auto","light","dark"].indexOf(config.theme) === -1) return Promise.reject(new Error("Invalid theme or designSystem."));
        return new Promise(function (resolvePromise, reject) {
            var attempts = 0;
            function attempt() {
                try {
                    var pair = resolve(config);
                    if (pair) { resolvePromise(mount(config,pair.host,pair.target)); return; }
                    if (++attempts >= 50) { reject(new Error("Could not find Data Label and Text Area: " + config.controlName)); return; }
                    setTimeout(attempt,200);
                } catch (error) { reject(error); }
            }
            attempt();
        });
    }
    window.K2VoiceInput = {
        version:"0.2.1",
        init:init,
        destroy:function (target) { var instance = instances.get(target); if (instance) instance.destroy(); },
        destroyAll:function () { Array.from(instances.values()).forEach(function (instance) { instance.destroy(); }); }
    };
})();
