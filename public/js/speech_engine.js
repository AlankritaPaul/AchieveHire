/**
 * AchieveHire Voice Studio Speech Engine
 * Handles clear language-matched TTS (0.85x / 0.96x / 1.08x),
 * automatic continuous microphone activation after interviewer speaks,
 * 12-bar live animated soundwaves, and 100% user-controlled stop/submit.
 */

(function () {
    class SpeechEngine {
        constructor() {
            this.synth = window.speechSynthesis || null;
            this.voices = [];
            this.isSpeaking = false;
            this.isRecording = false;
            this.transcript = '';
            this.interimTranscript = '';
            this.recognition = null;
            this.waveTimer = null;
            this.keepAliveTimer = null;
            this.audioCtx = null;
            this.analyser = null;
            this.micStream = null;
            this.lastSpeechPulse = 0;
            this.currentUtterance = null;
            this.speakToken = 0;
            this.mediaRecorder = null;
            this.recordedChunks = [];
            this.lastAudioUrl = null;
            this.answerStartTime = 0;

            if (this.synth) {
                const loadVoices = () => {
                    this.voices = this.synth.getVoices() || [];
                };
                loadVoices();
                if (typeof this.synth.onvoiceschanged !== 'undefined') {
                    this.synth.onvoiceschanged = loadVoices;
                }
            }
        }

        _pickVoice(language = 'English', gender = 'Neutral') {
            if (!this.voices || !this.voices.length) {
                if (this.synth) this.voices = this.synth.getVoices() || [];
            }
            const list = this.voices || [];
            if (!list.length) return null;

            const lang = (language || 'English').toLowerCase();
            const g = (gender || 'Neutral').toLowerCase();

            const femaleHints = ['heera', 'neerja', 'swara', 'kalpana', 'aria', 'jenny', 'zira', 'samantha', 'victoria', 'karen', 'female', 'woman', 'lekha', 'google uk english female', 'google us english'];
            const maleHints = ['ravi', 'prabhat', 'madhur', 'hemant', 'guy', 'david', 'mark', 'daniel', 'alex', 'male', 'man', 'google uk english male'];

            const scoreVoice = (v) => {
                const name = (v.name || '').toLowerCase();
                const vLang = (v.lang || '').toLowerCase();
                let s = 0;

                if (lang === 'hindi') {
                    if (vLang === 'en-in') s += 85;
                    else if (vLang.startsWith('hi')) s += 60;
                    else if (vLang.startsWith('en')) s += 30;
                } else if (lang === 'hinglish') {
                    if (vLang === 'en-in') s += 85;
                    else if (vLang.startsWith('hi')) s += 60;
                    else if (vLang.startsWith('en')) s += 30;
                } else {
                    if (vLang === 'en-in' || vLang === 'en-us' || vLang === 'en-gb') s += 70;
                    else if (vLang.startsWith('en')) s += 55;
                }

                // Prefer natural / neural / online Microsoft or Google voices
                if (name.includes('natural') || name.includes('online')) s += 35;
                if (name.includes('google') || name.includes('microsoft')) s += 15;

                // Gender matching
                if (g === 'female' && femaleHints.some((h) => name.includes(h))) s += 25;
                if (g === 'male' && maleHints.some((h) => name.includes(h))) s += 25;

                // Avoid robotic eSpeak / novelty voices
                if (name.includes('espeak') || name.includes('whisper') || name.includes('zarvox')) s -= 60;

                return s;
            };

            let best = list[0];
            let bestScore = -999;
            for (const v of list) {
                const sc = scoreVoice(v);
                if (sc > bestScore) {
                    bestScore = sc;
                    best = v;
                }
            }
            return best;
        }

        _recognitionLang(language = 'English') {
            const lang = (language || 'English').toLowerCase();
            if (lang === 'hindi') return 'hi-IN';
            if (lang === 'hinglish') return 'en-IN';
            return 'en-US';
        }

        _getWaveBars(container) {
            if (!container) {
                container = document.getElementById('ah-wave-canvas');
            }
            if (!container) return [];
            return Array.from(container.querySelectorAll('.wave-bar'));
        }

        startWaveAnimation(mode = 'speaking', container = null) {
            this.stopWaveAnimation();
            const tick = () => {
                const bars = this._getWaveBars(container);
                if (!bars.length) return;
                const now = Date.now();
                let audioLevel = 0;

                if (mode === 'recording' && this.analyser) {
                    try {
                        const data = new Uint8Array(this.analyser.frequencyBinCount);
                        this.analyser.getByteFrequencyData(data);
                        let sum = 0;
                        const slice = Math.min(24, data.length);
                        for (let i = 0; i < slice; i++) sum += data[i];
                        audioLevel = slice ? sum / slice / 255 : 0;
                    } catch (e) {
                        audioLevel = 0;
                    }
                }

                const recentSpeech = now - this.lastSpeechPulse < 700;
                bars.forEach((bar, idx) => {
                    bar.classList.remove('speaking', 'recording');
                    if (mode === 'speaking') {
                        bar.classList.add('speaking');
                        const phase = Math.sin(now / 110 + idx * 0.65);
                        const h = Math.round(12 + ((phase + 1) / 2) * 32);
                        bar.style.height = `${h}px`;
                    } else if (mode === 'recording') {
                        bar.classList.add('recording');
                        const surge = audioLevel > 0.05 ? audioLevel : recentSpeech ? 0.65 : 0.14;
                        const jitter = Math.abs(Math.sin(now / 85 + idx * 0.9));
                        const h = Math.round(8 + surge * 38 * (0.45 + 0.55 * jitter));
                        bar.style.height = `${Math.min(50, Math.max(7, h))}px`;
                    } else {
                        bar.style.height = '8px';
                    }
                });
            };
            tick();
            this.waveTimer = window.setInterval(tick, 75);
        }

        stopWaveAnimation() {
            if (this.waveTimer) {
                window.clearInterval(this.waveTimer);
                this.waveTimer = null;
            }
            const bars = this._getWaveBars();
            bars.forEach((bar) => {
                bar.classList.remove('speaking', 'recording');
                bar.style.height = '8px';
            });
        }

        cancelSpeech() {
            this.speakToken += 1;
            this.isSpeaking = false;
            if (this.keepAliveTimer) {
                window.clearInterval(this.keepAliveTimer);
                this.keepAliveTimer = null;
            }
            if (this.synth) {
                try {
                    this.synth.cancel();
                } catch (e) {
                    // ignore
                }
            }
        }

        _computeSpeechProfile(language = 'English', gender = 'Neutral', pitchOverride = null, tone = 'question') {
            const g = (gender || 'Neutral').toLowerCase();
            let pitch = 1.0;
            if (typeof pitchOverride === 'number' && !Number.isNaN(pitchOverride)) {
                pitch = pitchOverride;
            } else if (g === 'male') {
                pitch = 0.93;
            } else if (g === 'female') {
                pitch = 1.12;
            }

            // Subtle conversational modulation: warmer slightly lifted tone for reactions/encouragement,
            // firmer composed pitch for probing or executive prompts
            if (tone === 'reaction') pitch += 0.03;
            else if (tone === 'executive') pitch -= 0.04;
            else if (tone === 'probing') pitch -= 0.02;

            // Gentle Indian-English / Hindi phrasing inflection guard
            const l = (language || 'English').toLowerCase();
            if ((l === 'hindi' || l === 'hinglish') && g === 'female') {
                pitch = Math.min(1.18, pitch + 0.02);
            }

            return Math.max(0.75, Math.min(1.35, Number(pitch.toFixed(2))));
        }

        _splitIntoNaturalClauses(text) {
            const clean = String(text || '').replace(/\s+/g, ' ').trim();
            if (!clean) return [];
            const rawParts = clean.match(/[^.!?।:]+(?:[.!?।:]+|$)/g) || [clean];
            const clauses = [];
            for (const part of rawParts) {
                const p = part.trim();
                if (!p) continue;
                // Merge tiny orphan fragments (< 24 chars) with previous clause so cadence stays natural
                if (clauses.length && p.length < 24) {
                    clauses[clauses.length - 1] = `${clauses[clauses.length - 1]} ${p}`;
                } else {
                    clauses.push(p);
                }
            }
            return clauses.length ? clauses : [clean];
        }

        speak(text, options = {}) {
            const {
                language = 'English',
                gender = 'Neutral',
                rate = 0.96,
                pitch = null,
                tone = 'question',
                onStart = null,
                onEnd = null
            } = options;

            this.cancelSpeech();
            const token = this.speakToken;

            if (!this.synth || !text) {
                if (onStart) onStart();
                this.startWaveAnimation('speaking');
                const fallbackDelay = Math.min(2400, Math.max(800, (text || '').length * 22));
                window.setTimeout(() => {
                    if (token !== this.speakToken) return;
                    this.stopWaveAnimation();
                    if (onEnd) onEnd();
                }, fallbackDelay);
                return;
            }

            const clauses = this._splitIntoNaturalClauses(text);
            const effectiveRate = typeof rate === 'number' ? Math.max(0.7, Math.min(1.35, rate)) : 0.96;
            const computedPitch = this._computeSpeechProfile(language, gender, pitch, tone);
            const chosen = this._pickVoice(language, gender);

            let finished = false;
            const finishOnce = () => {
                if (finished || token !== this.speakToken) return;
                finished = true;
                this.isSpeaking = false;
                if (this.keepAliveTimer) {
                    window.clearInterval(this.keepAliveTimer);
                    this.keepAliveTimer = null;
                }
                this.stopWaveAnimation();
                if (onEnd) onEnd();
            };

            // Chrome speechSynthesis pauses on longer utterances (~15s) unless gently nudged
            this.keepAliveTimer = window.setInterval(() => {
                if (!this.synth || !this.isSpeaking || token !== this.speakToken) return;
                try {
                    if (this.synth.paused) {
                        this.synth.resume();
                    }
                } catch (e) {
                    // ignore
                }
            }, 9000);

            // Scale timeout safely for slow rates (0.85x) so long panel questions never cut off early
            const totalChars = clauses.join(' ').length;
            const safetyMs = Math.max(9000, Math.min(60000, Math.round((totalChars * 115) / effectiveRate)));
            window.setTimeout(finishOnce, safetyMs);

            let started = false;
            const speakClause = (idx) => {
                if (finished || token !== this.speakToken) return;
                if (idx >= clauses.length) {
                    finishOnce();
                    return;
                }

                const clauseText = clauses[idx];
                const utterance = new SpeechSynthesisUtterance(clauseText);
                if (chosen) {
                    utterance.voice = chosen;
                    utterance.lang = chosen.lang;
                } else {
                    utterance.lang = this._recognitionLang(language);
                }

                // Slightly adjust pitch/rate on opening reaction clause vs main question clause for natural voice modulation
                const isOpeningReaction = idx === 0 && clauses.length > 1;
                utterance.rate = isOpeningReaction ? Math.min(1.18, Number((effectiveRate + 0.03).toFixed(2))) : effectiveRate;
                utterance.pitch = isOpeningReaction ? Math.min(1.3, Number((computedPitch + 0.03).toFixed(2))) : computedPitch;
                utterance.volume = 1.0;
                this.currentUtterance = utterance;

                utterance.onstart = () => {
                    if (token !== this.speakToken) return;
                    this.isSpeaking = true;
                    this.startWaveAnimation('speaking');
                    if (!started) {
                        started = true;
                        if (onStart) onStart();
                    }
                };

                utterance.onend = () => {
                    if (finished || token !== this.speakToken) return;
                    if (idx + 1 < clauses.length) {
                        // Brief natural breath pause between sentences prevents robotic rush
                        window.setTimeout(() => speakClause(idx + 1), 160);
                    } else {
                        finishOnce();
                    }
                };

                utterance.onerror = () => {
                    finishOnce();
                };

                try {
                    this.synth.speak(utterance);
                } catch (e) {
                    finishOnce();
                }
            };

            // Yield briefly after cancel() to avoid Chromium dropping opening syllables
            window.setTimeout(() => {
                if (finished || token !== this.speakToken) return;
                this.isSpeaking = true;
                this.startWaveAnimation('speaking');
                if (!started) {
                    started = true;
                    if (onStart) onStart();
                }
                speakClause(0);
            }, 75);
        }

        async _initAudioAnalyser() {
            if (this.micStream) return;
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
            try {
                this.micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) {
                    this.audioCtx = new AudioCtx();
                    const src = this.audioCtx.createMediaStreamSource(this.micStream);
                    this.analyser = this.audioCtx.createAnalyser();
                    this.analyser.fftSize = 64;
                    src.connect(this.analyser);
                }
                if (typeof window.MediaRecorder !== 'undefined' && this.isRecording) {
                    try {
                        this.recordedChunks = [];
                        this.mediaRecorder = new MediaRecorder(this.micStream);
                        this.mediaRecorder.ondataavailable = (ev) => {
                            if (ev.data && ev.data.size > 0) this.recordedChunks.push(ev.data);
                        };
                        this.mediaRecorder.start(250);
                    } catch (recErr) {
                        this.mediaRecorder = null;
                    }
                }
            } catch (e) {
                // Mic permission denied or unavailable; waveform still animates smoothly via recognition events
            }
        }

        _teardownAudioAnalyser() {
            if (this.mediaRecorder) {
                try {
                    if (this.mediaRecorder.state !== 'inactive') {
                        this.mediaRecorder.stop();
                    }
                } catch (e) {
                    // ignore
                }
                this.mediaRecorder = null;
            }
            if (this.micStream) {
                try {
                    this.micStream.getTracks().forEach((t) => t.stop());
                } catch (e) {
                    // ignore
                }
                this.micStream = null;
            }
            if (this.audioCtx) {
                try {
                    this.audioCtx.close();
                } catch (e) {
                    // ignore
                }
                this.audioCtx = null;
            }
            this.analyser = null;
        }

        startListening(options = {}) {
            const {
                language = 'English',
                onInterim = null,
                onError = null
            } = options;

            this.stopListeningOnly();
            this.isRecording = true;
            this.transcript = '';
            this.interimTranscript = '';
            this.recordedChunks = [];
            this.lastAudioUrl = null;
            this.answerStartTime = Date.now();
            this.lastSpeechPulse = 0;

            this.startWaveAnimation('recording');
            this._initAudioAnalyser();

            const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRec) {
                if (onError) {
                    onError('Voice recognition is unavailable in this browser. Speak conceptually or switch to Keyboard Answer mode.');
                }
                return false;
            }

            const setupRecognition = () => {
                if (!this.isRecording) return;
                const rec = new SpeechRec();
                rec.continuous = true;
                rec.interimResults = true;
                rec.lang = this._recognitionLang(language);
                this.recognition = rec;

                rec.onsoundstart = () => {
                    this.lastSpeechPulse = Date.now();
                };
                rec.onspeechstart = () => {
                    this.lastSpeechPulse = Date.now();
                };

                rec.onresult = (event) => {
                    this.lastSpeechPulse = Date.now();
                    let finalChunk = '';
                    let interimChunk = '';
                    for (let i = event.resultIndex; i < event.results.length; i++) {
                        const res = event.results[i];
                        if (res.isFinal) {
                            finalChunk += res[0].transcript + ' ';
                        } else {
                            interimChunk += res[0].transcript;
                        }
                    }
                    if (finalChunk) {
                        this.transcript = (this.transcript + ' ' + finalChunk).trim();
                    }
                    this.interimTranscript = interimChunk.trim();
                    if (onInterim) {
                        const combined = [this.transcript, this.interimTranscript].filter(Boolean).join(' ').trim();
                        onInterim(combined);
                    }
                };

                rec.onerror = (evt) => {
                    if (evt && (evt.error === 'not-allowed' || evt.error === 'service-not-allowed')) {
                        this.isRecording = false;
                        this.stopWaveAnimation();
                        if (onError) {
                            onError('Microphone access was blocked by the browser. Allow microphone permissions or use Type Answer instead.');
                        }
                    }
                };

                rec.onend = () => {
                    // Preserve user control: auto-restart if Chrome timed out on silence before user clicked Stop Mic
                    if (this.isRecording) {
                        window.setTimeout(() => {
                            if (this.isRecording) {
                                setupRecognition();
                            }
                        }, 180);
                    }
                };

                try {
                    rec.start();
                } catch (e) {
                    // ignore already-started errors
                }
            };

            setupRecognition();
            return true;
        }

        stopListeningOnly() {
            this.isRecording = false;
            if (this.recognition) {
                try {
                    this.recognition.onend = null;
                    this.recognition.stop();
                } catch (e) {
                    // ignore
                }
                this.recognition = null;
            }
            this._teardownAudioAnalyser();
            this.stopWaveAnimation();
        }

        stopListeningAndGetTranscript() {
            const finalText = [this.transcript, this.interimTranscript].filter(Boolean).join(' ').trim();
            this.stopListeningOnly();
            this.transcript = '';
            this.interimTranscript = '';
            return finalText;
        }

        stopListeningAndGetData() {
            const finalText = [this.transcript, this.interimTranscript].filter(Boolean).join(' ').trim();
            const durationSeconds = this.answerStartTime
                ? Math.max(1, Math.round((Date.now() - this.answerStartTime) / 1000))
                : 0;

            let audioUrl = null;
            if (this.recordedChunks && this.recordedChunks.length > 0 && typeof Blob !== 'undefined') {
                try {
                    const mime = (this.mediaRecorder && this.mediaRecorder.mimeType) || 'audio/webm';
                    const blob = new Blob(this.recordedChunks, { type: mime });
                    if (blob.size > 0) {
                        audioUrl = URL.createObjectURL(blob);
                    }
                } catch (e) {
                    audioUrl = null;
                }
            }

            this.stopListeningOnly();
            this.transcript = '';
            this.interimTranscript = '';
            this.recordedChunks = [];
            this.answerStartTime = 0;
            return { transcript: finalText, durationSeconds, audioUrl };
        }

        analyzeDelivery(answerText, durationSeconds = 0, usedVoice = false) {
            const clean = (answerText || '').trim();
            const words = clean ? clean.split(/\s+/).filter(Boolean) : [];
            const wordCount = words.length;
            const secs = Math.max(0, Number(durationSeconds) || 0);
            const wpm = (usedVoice && secs >= 3 && wordCount >= 3) ? Math.round((wordCount / secs) * 60) : 0;

            let paceLabel = 'Typed Response';
            if (usedVoice) {
                if (wordCount === 0) paceLabel = 'No Audio Captured';
                else if (secs < 10 || wordCount < 15) paceLabel = 'Very Brief';
                else if (wpm > 175) paceLabel = 'Fast Pace — Slow Slightly';
                else if (wpm >= 105 && wpm <= 165) paceLabel = 'Ideal Pace';
                else paceLabel = 'Steady Pace';
            }

            const fillerPatterns = [
                ['um', /\bum+\b/gi],
                ['uh', /\buh+\b/gi],
                ['like', /\blike\b/gi],
                ['basically', /\bbasically\b/gi],
                ['actually', /\bactually\b/gi],
                ['literally', /\bliterally\b/gi],
                ['you know', /\byou know\b/gi],
                ['sort of', /\bsort of\b/gi],
                ['kind of', /\bkind of\b/gi],
                ['matlab', /\bmatlab\b/gi],
                ['yaani', /\byaani\b/gi]
            ];
            let fillerCount = 0;
            const detectedFillers = [];
            fillerPatterns.forEach(([label, rx]) => {
                const m = clean.match(rx);
                if (m && m.length) {
                    fillerCount += m.length;
                    detectedFillers.push(`${label} (${m.length})`);
                }
            });

            const starSignals = {
                situation: /\b(when|during|while|project|at my|previously|last year|context|background|experience|jab|dauran|pehle|pichhle|kaarya)\b/i.test(clean),
                task: /\b(goal|task|responsible|needed to|challenge|problem|issue|requirement|assigned|target|zimmedari|lakshya|samasya|chunauti)\b/i.test(clean),
                action: /\b(built|designed|implemented|created|led|optimized|debugged|tested|resolved|used|i did|we decided|refactored|banaya|likha|sudhara|hal kiya|lagaya|laagu)\b/i.test(clean),
                result: /\b(result|outcome|improved|reduced|increased|achieved|delivered|faster|saved|%|percent|learned|impact|parinam|natija|behtar|kam|badha|laabh)\b/i.test(clean)
            };
            const starScore = Object.values(starSignals).filter(Boolean).length;

            return {
                wordCount,
                durationSeconds: secs,
                usedVoice: Boolean(usedVoice),
                wpm,
                paceLabel,
                fillerCount,
                detectedFillers: detectedFillers.slice(0, 3),
                starSignals,
                starScore
            };
        }

        stopAll() {
            this.cancelSpeech();
            this.stopListeningOnly();
        }
    }

    window.speechEngine = new SpeechEngine();
})();
