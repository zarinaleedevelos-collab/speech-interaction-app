// DOM Elements
const pages = document.querySelectorAll('.page');
const navBtns = document.querySelectorAll('.nav-btn');

// State
let recognizing = false;
let recognition;
let synth = window.speechSynthesis;
let currentUtterance = null;
let voices = [];
let speechHistory = [];

// Accumulates only the finalized segments during a recognition session.
// Interim results are shown live but never appended to this until confirmed.
let finalTranscript = '';
let lastConfidence = 0;

// ─────────────────────────────────────────────────────────────────────
// Naga Bicol (Bikol Central) translation dictionary
// English → Naga Bicol phrase/word map
// ─────────────────────────────────────────────────────────────────────
const EN_TO_NAGA_BICOL_PHRASES = {
    "good morning": "Maogmang aga.",
    "good afternoon": "Maogmang hapon.",
    "good evening": "Maogmang banggi.",
    "hello": "Kumusta.",
    "how are you": "Kumusta ka?",
    "i am fine": "Maray man ako.",
    "thank you": "Salamat.",
    "thank you very much": "Dios mabalos.",
    "you're welcome": "Mayo man.",
    "excuse me": "Patawad tabi.",
    "i'm sorry": "Pasensiya na.",
    "please help me": "Tabangi ako tabi.",
    "what is your name": "Ano an ngaran mo?",
    "my name is maria": "Maria an ngaran ko.",
    "where are you from": "Taga sain ka?",
    "i am from naga city": "Taga-Naga City ako.",
    "how old are you": "Pirang taon ka na?",
    "i am twenty years old": "Beynte anyos na ako.",
    "where do you live": "Hain ka nag-iistar?",
    "i live in camarines sur": "Nag-iistar ako sa Camarines Sur.",
    "i am hungry": "Nagugutom ako.",
    "i am thirsty": "Nauuhaw ako.",
    "i am tired": "Kapoy ako.",
    "i am sleepy": "Hihingantog ako.",
    "i am sick": "May sakit ako.",
    "i need water": "Kinahanglan ko nin tubig.",
    "i need food": "Kinahanglan ko nin pagkain.",
    "let's go": "Maadto na kita.",
    "let's go home": "Mag-uli na kita.",
    "wait for me": "Hulata ako.",
    "come here": "Duman ka digdi.",
    "sit down": "Muntok ka.",
    "stand up": "Tindog.",
    "open the door": "Bukasa an pwerta.",
    "close the window": "Sirhana an bentana.",
    "turn on the light": "Sindia an suga.",
    "turn off the light": "Pataya an suga.",
    "what time is it": "Anong oras na?",
    "it is late": "Marhay na an oras.",
    "i am happy": "Masaya ako.",
    "i am sad": "Maluya an boot ko.",
    "do not worry": "Dae ka mag-alala.",
    "i love you": "Namumutan taka.",
    "i miss you": "Namimiss taka.",
    "good luck": "Buena suerte.",
    "congratulations": "Parabens.",
    "happy birthday": "Maogmang kaarawan.",
    "merry christmas": "Maogmang Pasko.",
    "happy new year": "Maogmang Bagong Taon.",
    "see you tomorrow": "Magkikita kita buwas.",
    "where are you going": "Hain ka makadto?",
    "i am going to school": "Makakadto ako sa eskwelahan.",
    "i am going to work": "Makakadto ako sa trabaho.",
    "i am studying": "Nag-aadal ako.",
    "i am working": "Nagtatrabaho ako.",
    "i am cooking": "Nagluluto ako.",
    "i am cleaning the house": "Naglilinig ako nin harong.",
    "i am reading a book": "Nagbabasa ako nin libro.",
    "i am writing a letter": "Nagsusurat ako nin surat.",
    "i am listening to music": "Nagmamati ako nin musika.",
    "i am watching television": "Naghihiling ako nin telebisyon.",
    "i am using my phone": "Ginagamit ko an cellphone ko.",
    "please call me": "Tawagan mo ako tabi.",
    "send me a message": "Padalhan mo ako nin mensahe.",
    "i am at home": "Nasa harong ako.",
    "i am in the office": "Nasa opisina ako.",
    "i am at the market": "Nasa merkado ako.",
    "how much is this": "Gurano ini?",
    "it is expensive": "Mahal ini.",
    "it is cheap": "Mura ini.",
    "i want to buy this": "Gusto kong bakalon ini.",
    "give me one kilo of rice": "Tawan mo ako nin sarong kilo na bugas.",
    "do you have change": "May sinsilyo ka?",
    "where is the bathroom": "Hain an kasilyas?",
    "i need medicine": "Kinahanglan ko nin bulong.",
    "call a doctor": "Tawagan an doktor.",
    "i have a headache": "Masakit an payo ko.",
    "i have a fever": "May lagnat ako.",
    "i have a cough": "Inuubo ako.",
    "i have a cold": "Sinisip-on ako.",
    "the weather is hot": "Mainit an panahon.",
    "the weather is cold": "Matugnaw an panahon.",
    "it is raining": "Nag-uuran.",
    "bring an umbrella": "Magdara nin payong.",
    "today is monday": "Lunes ngonian.",
    "tomorrow is tuesday": "Martes buwas.",
    "yesterday was sunday": "Domingo kahapon.",
    "i am busy today": "Busy ako ngonian.",
    "i am free tomorrow": "Libre ako buwas.",
    "let's eat": "Mangkaon na kita.",
    "the food is delicious": "Masiram an pagkain.",
    "i like this": "Gusto ko ini.",
    "i don't like this": "Dae ko gusto ini.",
    "this is beautiful": "Magayon ini.",
    "this is difficult": "Mahirap ini.",
    "this is easy": "Madali ini.",
    "i understand": "Nasisabotan ko.",
    "i don't understand": "Dae ko nasasabutan.",
    "can you repeat that": "Puwede mo uliton?",
    "see you later": "Magkita kita liwat."
};

const EN_TO_NAGA_BICOL_WORDS = {
    // Colors
    'red': 'pula', 'blue': 'asul', 'yellow': 'giyaw', 'green': 'berde', 'black': 'itom', 'white': 'puti',
    
    // Body Parts
    'head': 'payo', 'hair': 'buhok', 'eye': 'mata', 'eyes': 'mata', 'nose': 'dungo', 'mouth': 'nguso',
    'ear': 'talinga', 'ears': 'talinga', 'hand': 'kamot', 'hands': 'kamot', 'foot': 'bitis', 'feet': 'bitis',
    
    // Nature
    'sun': 'saldang', 'moon': 'bulan', 'star': 'bitoon', 'sky': 'langit', 'cloud': 'panganoron',
    'rain': 'uran', 'tree': 'kahoy', 'flower': 'burak', 'water': 'tubig', 'fire': 'kalayo', 'earth': 'daga',
    
    // Animals
    'dog': 'ayam', 'cat': 'ikos', 'bird': 'gamgam', 'fish': 'sira', 'pig': 'orig', 'cow': 'baka',
    'chicken': 'manok', 'snake': 'halas', 'rat': 'kino', 'mouse': 'kino',
    
    // Family
    'mother': 'nanay', 'father': 'tatay', 'brother': 'tugang na lalaki', 'sister': 'tugang na babaye',
    'child': 'aki', 'children': 'mga aki', 'grandmother': 'lola', 'grandfather': 'lolo',
    
    // Pronouns
    'i': 'ako', 'me': 'sako', 'my': 'sakuya', 'mine': 'sakuya',
    'you': 'ika', 'your': 'saimo', 'yours': 'saimo',
    'he': 'siya', 'she': 'siya', 'his': 'niya', 'her': 'niya',
    'we': 'kita', 'us': 'sato', 'our': 'sato',
    'they': 'sinda', 'them': 'sainda', 'their': 'sainda',
    'it': 'ini', 'this': 'ini', 'that': 'idto',
    
    // Verbs
    'is': 'iyo', 'are': 'iyo', 'am': 'iyo',
    'go': 'duman', 'going': 'maduman', 'went': 'nagduman',
    'come': 'digdi', 'eat': 'kakan', 'eating': 'nagkakakan',
    'drink': 'inom', 'drinking': 'nag-iinom',
    'sleep': 'turog', 'sleeping': 'nagtuturog',
    'walk': 'lakaw', 'run': 'dalagan', 'jump': 'lukso',
    'sit': 'tukaw', 'stand': 'tindog',
    'speak': 'taram', 'say': 'sabi', 'said': 'nagsabi',
    'see': 'hiling', 'look': 'hiling', 'hear': 'dangog',
    'know': 'aram', 'think': 'isip', 'want': 'gusto',
    'like': 'gusto', 'love': 'padangat', 'need': 'kaipuhan',
    'have': 'igwa', 'has': 'igwa', 'had': 'igwa',
    'give': 'tao', 'take': 'kua', 'make': 'gibo',
    'put': 'bugtak', 'get': 'kua', 'buy': 'bakal',
    'help': 'tabang', 'stop': 'pundo', 'start': 'puon',
    'read': 'basa', 'write': 'surat', 'play': 'kawat',
    'work': 'trabaho', 'learn': 'adal', 'study': 'adal',
    
    // Adjectives
    'good': 'marhay', 'bad': 'maraot', 'beautiful': 'magayon', 'ugly': 'makanos',
    'big': 'dakula', 'small': 'sadit', 'new': 'bago', 'old': 'luma',
    'hot': 'mainit', 'cold': 'malipot', 'fast': 'marikas',
    'slow': 'maluway', 'happy': 'maogma', 'sad': 'mamundo',
    'hungry': 'gutom', 'tired': 'pagal', 'sick': 'may hilang',
    'healthy': 'marahay', 'rich': 'mayaman', 'poor': 'tius',
    'true': 'totoo', 'false': 'sala', 'right': 'tama', 'wrong': 'sala',
    'clean': 'malinig', 'dirty': 'maati', 'strong': 'makusog', 'weak': 'maluya',
    'hard': 'matagas', 'soft': 'malumoy', 'heavy': 'magabat', 'light': 'magian',
    
    // Nouns
    'house': 'harong', 'home': 'harong', 'school': 'eskwelahan',
    'food': 'kakanon', 'money': 'kwarta',
    'person': 'tawo', 'people': 'mga tawo', 'man': 'lalaki', 'woman': 'babaye', 
    'friend': 'amigo', 'teacher': 'paratukdo', 'student': 'estudyante', 
    'day': 'aldaw', 'night': 'banggi', 'morning': 'aga',
    'afternoon': 'hapon', 'time': 'oras', 'year': 'taon',
    'month': 'bulan', 'week': 'semana', 'place': 'lugar',
    
    // Adverbs & Conjunctions
    'no': 'dai', 'not': 'bako', "don't": 'dai', "doesn't": 'dai',
    'yes': 'iyo', 'also': 'man', 'very': 'marhay', 'too': 'man',
    'here': 'digdi', 'there': 'duman', 'where': 'sain',
    'when': 'nuarin', 'why': 'tano', 'how': 'pano',
    'what': 'ano', 'who': 'sisay', 'which': 'arin',
    'because': 'ta', 'and': 'asin', 'or': 'o', 'but': 'pero',
    'if': 'kun', 'then': 'dangan', 'already': 'na', 'again': 'utro',
    'now': 'ngunyan', 'later': 'taud-taud', 'always': 'pirmi',
    'never': 'dai nanggad', 'sometimes': 'minsan',
    
    // Greetings
    'hello': 'kumusta', 'hi': 'kumusta', 'goodbye': 'paaram',
    'please': 'tabi', 'thanks': 'salamat', 'sorry': 'dispensa',
    'okay': 'sige', 'sir': 'sir', 'ma\'am': 'ma\'am',
    
    // Numbers
    'one': 'saro', 'two': 'duwa', 'three': 'tulo', 'four': 'apat',
    'five': 'lima', 'six': 'anom', 'seven': 'pito', 'eight': 'walo',
    'nine': 'siyam', 'ten': 'sampulo',
};

// ─────────────────────────────────────────────────────────────────────
// English translation dictionary (Naga Bicol → English)
// Dynamically built from the mapping to ensure bidirectional accuracy
// ─────────────────────────────────────────────────────────────────────
const NAGA_BICOL_TO_EN_PHRASES = {};
for (const [en, bcl] of Object.entries(EN_TO_NAGA_BICOL_PHRASES)) {
    // Keep the most common english phrase for a given bicol phrase
    if (!NAGA_BICOL_TO_EN_PHRASES[bcl]) {
        NAGA_BICOL_TO_EN_PHRASES[bcl] = en;
    }
}

const NAGA_BICOL_TO_EN_WORDS = {};
for (const [en, bcl] of Object.entries(EN_TO_NAGA_BICOL_WORDS)) {
    // Keep the first mapping as primary translation
    if (!NAGA_BICOL_TO_EN_WORDS[bcl]) {
        NAGA_BICOL_TO_EN_WORDS[bcl] = en;
    }
}

/**
 * Perform translation based on given dictionaries
 * @param {string} text - Input text
 * @param {Object} phraseDict - The phrase mapping to use
 * @param {Object} wordDict - The word mapping to use
 * @returns {string} - Translated text
 */
function translateTextWithDictionaries(text, phraseDict, wordDict) {
    if (!text || text.trim() === '') return '';
    
    // Normalize string
    let normalized = text.toLowerCase().trim().replace(/[.,!?]/g, '');
    
    // Check exact phrase matches first
    if (phraseDict[normalized]) {
        return capitalizeFirstLetter(phraseDict[normalized]);
    }
    
    // Perform greedy phrase matching
    let result = [];
    let words = normalized.split(/\s+/);
    let i = 0;
    
    while (i < words.length) {
        let matchFound = false;
        
        // Try longest possible phrases first (up to 4 words)
        for (let len = 4; len >= 2; len--) {
            if (i + len <= words.length) {
                let phrase = words.slice(i, i + len).join(' ');
                if (phraseDict[phrase]) {
                    result.push(phraseDict[phrase]);
                    i += len;
                    matchFound = true;
                    break;
                }
            }
        }
        
        if (!matchFound) {
            let clean = words[i].replace(/[^a-z']/g, '');
            result.push(wordDict[clean] || words[i]);
            i++;
        }
    }
    
    return capitalizeFirstLetter(result.join(' '));
}

function capitalizeFirstLetter(str) {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Settings state
let userSettings = {
    dark_mode: false,
    font_size: 'medium',
    speech_rate: 1.0,
    preferred_voice: 'default'
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initSpeechRecognition();
    initSpeechSynthesis();
    loadSettings();
    setupEventListeners();
});

// Navigation
function initNavigation() {
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.target;
            navBtns.forEach(b => b.classList.remove('active'));
            pages.forEach(p => p.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(target).classList.add('active');
            
            if(target === 'history-page') {
                renderHistory();
            }
        });
    });
}

// Settings
async function loadSettings() {
    // Try to load from local storage
    const localSettings = localStorage.getItem('bicolAssistantSettings');
    if(localSettings) {
        userSettings = JSON.parse(localSettings);
        applySettings();
    }
}

function applySettings() {
    document.documentElement.setAttribute('data-theme', userSettings.dark_mode ? 'dark' : 'light');
    document.documentElement.setAttribute('data-font-size', userSettings.font_size);
    
    // Update UI elements
    document.getElementById('dark-mode-toggle').checked = userSettings.darkMode;
    document.getElementById('font-size-select').value = userSettings.fontSize;
    document.getElementById('default-speed').value = userSettings.speechRate;
    document.getElementById('default-speed-val').textContent = userSettings.speechRate.toFixed(1) + 'x';
    
    // Sync with player speed if not currently playing
    document.getElementById('speed-slider').value = userSettings.speechRate;
    document.getElementById('speed-value').textContent = userSettings.speechRate.toFixed(1) + 'x';
    
    if(userSettings.preferredVoice !== 'default') {
        const select = document.getElementById('preferred-voice');
        // only set if option exists
        const optionExists = Array.from(select.options).some(opt => opt.value === userSettings.preferredVoice);
        if(optionExists) {
            select.value = userSettings.preferredVoice;
        }
    }
}

function saveSettings() {
    userSettings.darkMode = document.getElementById('dark-mode-toggle').checked;
    userSettings.fontSize = document.getElementById('font-size-select').value;
    userSettings.speechRate = parseFloat(document.getElementById('default-speed').value);
    userSettings.preferredVoice = document.getElementById('preferred-voice').value;
    
    const apiKey = document.getElementById('openai-api-key').value.trim();
    if (apiKey) {
        localStorage.setItem('openai_api_key', apiKey);
        TRANSLATION_API_CONFIG.apiKey = apiKey;
    } else {
        localStorage.removeItem('openai_api_key');
        TRANSLATION_API_CONFIG.apiKey = '';
    }

    localStorage.setItem('bicol_assistant_settings', JSON.stringify(userSettings));
    applySettings();
}

// Speech Recognition (STT)
function initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        alert("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
        return;
    }

    recognition = new SpeechRecognition();

    // continuous:false = recognition stops cleanly after silence,
    // which prevents the engine from restarting and re-sending old transcripts.
    recognition.continuous = false;
    recognition.interimResults = true;  // show live text while speaking
    recognition.maxAlternatives = 1;    // only the best hypothesis

    recognition.onstart = function() {
        recognizing = true;
        finalTranscript = '';            // reset accumulator
        lastConfidence = 0;
        document.getElementById('mic-btn').classList.add('listening');
        document.getElementById('status-indicator').textContent = 'Listening...';
        document.getElementById('waveform').classList.remove('hidden');
        document.getElementById('recognized-text').value = '';
        document.getElementById('confidence-display').textContent = 'Confidence: --%';
    };

    recognition.onerror = function(event) {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed' || event.error === 'permission-denied') {
            alert('Microphone access denied. Please allow microphone permissions in your browser settings.');
        } else if (event.error === 'no-speech') {
            document.getElementById('status-indicator').textContent = 'No speech detected. Try again.';
        } else {
            document.getElementById('status-indicator').textContent = `Error: ${event.error}`;
        }
        recognizing = false;
        stopRecognition();
    };

    recognition.onend = function() {
        recognizing = false;
        stopRecognition();

        // Show the finalized text cleanly (no interim suffix)
        const textBox = document.getElementById('recognized-text');
        textBox.value = finalTranscript.trim();

        // Auto-translate if there is recognized text
        if (finalTranscript.trim() !== '') {
            translateText();
        } else {
            document.getElementById('status-indicator').textContent = 'Ready';
        }
    };

    recognition.onresult = function(event) {
        // We only look at results from event.resultIndex onward to avoid
        // re-processing segments that were already finalized in previous calls.
        let interimText = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            const transcript = result[0].transcript;

            if (result.isFinal) {
                // Append confirmed words to the accumulator
                finalTranscript += (finalTranscript ? ' ' : '') + transcript.trim();
                lastConfidence = result[0].confidence;
                document.getElementById('confidence-display').textContent =
                    `Confidence: ${Math.round(lastConfidence * 100)}%`;
            } else {
                // Collect interim (unconfirmed) words for live display only
                interimText += transcript;
            }
        }

        // Show finalized words + live interim preview in the text area.
        // The interim text is appended for visual feedback but NOT saved to finalTranscript.
        const textBox = document.getElementById('recognized-text');
        textBox.value = finalTranscript + (interimText ? ' ' + interimText : '');
    };
}

function toggleRecognition() {
    if (recognizing) {
        recognition.stop();
        return;
    }
    
    const sourceLang = document.getElementById('source-lang').value;
    // Bicol (bcl) is not strictly supported by Web Speech API. We use fil-PH as fallback.
    recognition.lang = sourceLang === 'bcl' ? 'fil-PH' : 'en-US'; 
    
    try {
        recognition.start();
    } catch (e) {
        console.error('Error starting recognition:', e);
    }
}

function stopRecognition() {
    document.getElementById('mic-btn').classList.remove('listening');
    document.getElementById('status-indicator').textContent = 'Ready';
    document.getElementById('waveform').classList.add('hidden');
}

// Text to Speech (TTS)
function initSpeechSynthesis() {
    function populateVoiceList() {
        voices = synth.getVoices();
        const voiceSelect = document.getElementById('preferred-voice');
        voiceSelect.innerHTML = '<option value="default">System Default</option>';
        
        voices.forEach((voice) => {
            const option = document.createElement('option');
            option.textContent = `${voice.name} (${voice.lang})`;
            option.value = voice.name;
            voiceSelect.appendChild(option);
        });
        
        if(userSettings.preferredVoice !== 'default') {
            const optionExists = Array.from(voiceSelect.options).some(opt => opt.value === userSettings.preferredVoice);
            if(optionExists) {
                voiceSelect.value = userSettings.preferredVoice;
            }
        }
    }

    populateVoiceList();
    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = populateVoiceList;
    }
}

function playSpeech(text) {
    if (synth.speaking) {
        synth.cancel();
    }
    
    if (text !== '') {
        currentUtterance = new SpeechSynthesisUtterance(text);
        
        // Settings
        const speed = document.getElementById('speed-slider').value;
        currentUtterance.rate = parseFloat(speed);
        
        const selectedVoiceName = document.getElementById('preferred-voice').value;
        if(selectedVoiceName !== 'default') {
            const selectedVoice = voices.find(v => v.name === selectedVoiceName);
            if(selectedVoice) {
                currentUtterance.voice = selectedVoice;
            }
        }
        
        // Language
        const targetLang = document.getElementById('target-lang').value;
        currentUtterance.lang = targetLang === 'bcl' ? 'fil-PH' : 'en-US'; 
        
        currentUtterance.onstart = () => {
            document.getElementById('status-indicator').textContent = 'Speaking...';
            document.getElementById('play-btn').style.display = 'none';
            document.getElementById('pause-btn').style.display = 'inline-block';
            document.getElementById('resume-btn').style.display = 'none';
        };
        
        currentUtterance.onpause = () => {
            document.getElementById('status-indicator').textContent = 'Paused';
            document.getElementById('play-btn').style.display = 'none';
            document.getElementById('pause-btn').style.display = 'none';
            document.getElementById('resume-btn').style.display = 'inline-block';
        };
        
        currentUtterance.onresume = () => {
            document.getElementById('status-indicator').textContent = 'Speaking...';
            document.getElementById('play-btn').style.display = 'none';
            document.getElementById('pause-btn').style.display = 'inline-block';
            document.getElementById('resume-btn').style.display = 'none';
        }
        
        currentUtterance.onend = () => {
            document.getElementById('status-indicator').textContent = 'Ready';
            resetPlaybackButtons();
        };
        
        currentUtterance.onerror = (e) => {
            console.error('Speech Synthesis Error', e);
            document.getElementById('status-indicator').textContent = 'Ready';
            resetPlaybackButtons();
        };
        
        synth.speak(currentUtterance);
    }
}

function resetPlaybackButtons() {
    document.getElementById('play-btn').style.display = 'inline-block';
    document.getElementById('pause-btn').style.display = 'inline-block';
    document.getElementById('resume-btn').style.display = 'none';
}

// ─────────────────────────────────────────────────────────────────────
// Advanced AI Translation Engine Setup
// ─────────────────────────────────────────────────────────────────────
// Configuration for advanced translation model (e.g. OpenAI)
const TRANSLATION_API_CONFIG = {
    provider: 'openai', 
    apiKey: localStorage.getItem('openai_api_key') || '', 
    endpoint: 'https://api.openai.com/v1/chat/completions'
};

/**
 * Attempts to translate using OpenAI's GPT models for near Google Translate-level accuracy.
 * Includes retry logic and response validation.
 */
async function callOpenAIApi(text, sourceLang, targetLang, retries = 1) {
    if (!TRANSLATION_API_CONFIG.apiKey) throw new Error("No API Key");

    const sourceName = sourceLang === 'en' ? 'English' : 'Naga Bicol (Bikol Central)';
    const targetName = targetLang === 'en' ? 'English' : 'Naga Bicol (Bikol Central)';

    const systemPrompt = `You are a professional, native-level translator fluent in both English and Naga Bicol (Bikol Central / Legazpi Bicol).
Your task is to translate the following text from ${sourceName} to ${targetName} with Google Translate-level accuracy.
Rules:
1. Ensure the translation is contextually correct, grammatically accurate, and sounds completely natural to a native speaker.
2. DO NOT perform literal word-for-word translations if it breaks the natural flow of the language.
3. For Naga Bicol, use proper sentence structures (often Verb-Subject-Object).
4. Output ONLY the translated text. Do not add quotes, explanations, or introductory text.
5. Ensure the translated sentence is complete and leaves no words missing.`;

    try {
        const response = await fetch(TRANSLATION_API_CONFIG.endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${TRANSLATION_API_CONFIG.apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: text }
                ],
                temperature: 0.3,
                max_tokens: 500
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`OpenAI API Error: ${errorData.error?.message || response.statusText}`);
        }

        const data = await response.json();
        let translated = data.choices[0].message.content.trim();
        
        // Validation
        if (!translated || (translated.length < text.length * 0.2 && text.length > 10)) {
            throw new Error("Validation failed: Translation appears incomplete.");
        }

        return translated;

    } catch (error) {
        if (retries > 0) {
            console.warn(`Translation failed. Retrying... (${retries} retries left). Error:`, error);
            await new Promise(r => setTimeout(r, 1000));
            return callOpenAIApi(text, sourceLang, targetLang, retries - 1);
        } else {
            throw error;
        }
    }
}

/**
 * Applies grammar rules to English -> Naga Bicol translation to make it natural
 * Reorders Subject-Verb-Object (SVO) to Verb-Subject-Object (VSO) when applicable
 */
function applyBicolGrammarRules(text) {
    if (!text) return text;
    
    let words = text.split(/\s+/);
    if (words.length >= 2) {
        // Pronoun inversion rule for verbs (e.g., "Ako nagkakan" -> "Nagkakan ako")
        const pronouns = ['ako', 'ika', 'siya', 'kita', 'sinda'];
        if (pronouns.includes(words[0].toLowerCase())) {
            // Check if second word looks like a verb
            const verbPrefixes = ['nag', 'mag', 'na', 'ma', 'umi', 'kuma', 'nagka', 'iyo', 'dai', 'bako'];
            const isVerb = verbPrefixes.some(prefix => words[1].toLowerCase().startsWith(prefix));
            
            if (isVerb) {
                // Swap subject and verb to match natural Bicol VSO structure
                const temp = words[0];
                words[0] = words[1];
                words[1] = temp;
                
                // Fix capitalization
                words[0] = capitalizeFirstLetter(words[0]);
                words[1] = words[1].toLowerCase();
            }
        }
    }
    return deduplicateWords(words.join(' '));
}

/**
 * Applies grammar rules to Naga Bicol -> English translation
 * Reorders Verb-Subject-Object (VSO) back to Subject-Verb-Object (SVO)
 */
function applyEnglishGrammarRules(text) {
    if (!text) return text;
    
    let words = text.split(/\s+/);
    if (words.length >= 2) {
        const enPronouns = ['i', 'you', 'he', 'she', 'we', 'they', 'it'];
        if (enPronouns.includes(words[1].toLowerCase())) {
            // Swap Verb and Subject back to English natural order
            const temp = words[0];
            words[0] = words[1];
            words[1] = temp;
            
            words[0] = capitalizeFirstLetter(words[0]);
            words[1] = words[1].toLowerCase();
        }
    }
    return deduplicateWords(words.join(' '));
}

/**
 * Orchestrator for Advanced Translation
 * Uses OpenAI for professional translation, falling back to local grammar rules if no key is present or API fails.
 */
async function advancedTranslate(text, sourceLang, targetLang) {
    // 1. Context Cleaning
    const cleanText = deduplicateWords(text);
    if (!cleanText) return "";

    // Load API Key from current settings just in case
    TRANSLATION_API_CONFIG.apiKey = localStorage.getItem('openai_api_key') || '';
    
    // 2. AI Model Translation Attempt
    if (TRANSLATION_API_CONFIG.apiKey) {
        try {
            console.log("Requesting advanced AI translation...");
            let aiTranslation = await callOpenAIApi(cleanText, sourceLang, targetLang);
            aiTranslation = deduplicateWords(aiTranslation); // Post-processing cleanup
            return aiTranslation;
        } catch (e) {
            console.warn("AI API failed or invalid, falling back to advanced local engine:", e);
        }
    }
    
    // 3. Fallback to Advanced Rules-Based Engine (Dictionary + Structural Grammar)
    console.log("Using local advanced fallback translation engine.");
    let translatedText = '';
    if (sourceLang === 'en' && targetLang === 'bcl') {
        translatedText = translateTextWithDictionaries(cleanText, EN_TO_NAGA_BICOL_PHRASES, EN_TO_NAGA_BICOL_WORDS);
        translatedText = applyBicolGrammarRules(translatedText);
    } else if (sourceLang === 'bcl' && targetLang === 'en') {
        translatedText = translateTextWithDictionaries(cleanText, NAGA_BICOL_TO_EN_PHRASES, NAGA_BICOL_TO_EN_WORDS);
        translatedText = applyEnglishGrammarRules(translatedText);
    } else {
        translatedText = cleanText;
    }
    
    return translatedText;
}

// ─────────────────────────────────────────────────────────────────────
// Translation Execution Logic
// ─────────────────────────────────────────────────────────────────────
async function translateText() {
    // Read directly from the textarea so typed text works flawlessly
    const rawText = document.getElementById('recognized-text').value.trim();
    if (!rawText) return;

    // Deduplicate any stray repeated words that may appear at word boundaries
    const text = deduplicateWords(rawText);

    // Update the textarea to show the clean, deduplicated source text
    document.getElementById('recognized-text').value = text;

    const sourceLang = document.getElementById('source-lang').value;
    const targetLang = document.getElementById('target-lang').value;

    document.getElementById('status-indicator').textContent = 'Processing Translation...';

    try {
        // Execute Advanced AI Translation
        const translatedText = await advancedTranslate(text, sourceLang, targetLang);

        document.getElementById('translated-text').value = translatedText;
        document.getElementById('status-indicator').textContent = 'Ready';

        // Persist to history
        const confText = document.getElementById('confidence-display').textContent;
        const confMatch = confText.match(/\d+/);
        const confScore = confMatch ? parseFloat(confMatch[0]) : null;

        const historyItem = {
            id: crypto.randomUUID(),
            source_language: sourceLang === 'bcl' ? 'Naga Bicol' : 'English',
            target_language: targetLang === 'bcl' ? 'Naga Bicol' : 'English',
            original_text: text,
            translated_text: translatedText,
            confidence_score: confScore,
            created_at: new Date().toISOString()
        };

        speechHistory.push(historyItem);
        saveHistoryToLocal();

        if (typeof saveHistoryToSupabase === 'function') {
            saveHistoryToSupabase(historyItem);
        }

        // Auto-play the translation
        playSpeech(translatedText);
        renderHistory();
        
    } catch (error) {
        console.error("Translation Error:", error);
        document.getElementById('status-indicator').textContent = 'Translation Failed';
    }
}

/**
 * Remove consecutive duplicate words that can appear when the Web Speech API
 * accidentally repeats a segment (e.g. "where where are are we going").
 * Only removes adjacent duplicates; preserves intentional repetition.
 * @param {string} text
 * @returns {string}
 */
function deduplicateWords(text) {
    if (!text) return text;
    const words = text.trim().split(/\s+/);
    const deduped = words.filter((word, idx) => {
        if (idx === 0) return true;
        // Case-insensitive comparison with the previous word
        return word.toLowerCase() !== words[idx - 1].toLowerCase();
    });
    return deduped.join(' ');
}

function saveHistoryToLocal() {
    localStorage.setItem('bicolAssistantHistory', JSON.stringify(speechHistory));
}

async function loadHistoryFromLocal() {
    // Check local storage first
    const history = localStorage.getItem('bicolAssistantHistory');
    if(history) {
        speechHistory = JSON.parse(history);
    }
    
    // Attempt to sync from Supabase if available
    if (typeof fetchHistoryFromSupabase === 'function') {
        const sbHistory = await fetchHistoryFromSupabase();
        if (sbHistory && sbHistory.length > 0) {
            speechHistory = sbHistory;
            saveHistoryToLocal(); // Cache locally
        }
    }
}

async function renderHistory() {
    await loadHistoryFromLocal();
    const list = document.getElementById('history-list');
    list.innerHTML = '';
    
    if(speechHistory.length === 0) {
        list.innerHTML = '<p style="padding: 1rem;">No history found.</p>';
        return;
    }
    
    // Sorting
    const sort = document.getElementById('sort-history').value;
    const sortedHistory = [...speechHistory].sort((a, b) => {
        return sort === 'newest' 
            ? new Date(b.created_at) - new Date(a.created_at)
            : new Date(a.created_at) - new Date(b.created_at);
    });
    
    // Searching
    const search = document.getElementById('search-history').value.toLowerCase();
    
    sortedHistory.forEach(item => {
        if(search && !item.original_text.toLowerCase().includes(search) && !item.translated_text.toLowerCase().includes(search)) {
            return; // skip
        }
        
        const el = document.createElement('div');
        el.className = 'history-item';
        const date = new Date(item.created_at).toLocaleString();
        
        const confDisplay = item.confidence_score !== null ? `${item.confidence_score}%` : '--';
        
        el.innerHTML = `
            <div class="history-header">
                <span><strong>${item.source_language.toUpperCase()}</strong> &rarr; <strong>${item.target_language.toUpperCase()}</strong></span>
                <span>${date} | Conf: ${confDisplay}</span>
            </div>
            <div class="history-body">
                <p><strong>Original:</strong> ${item.original_text}</p>
                <p><strong>Translated:</strong> ${item.translated_text}</p>
            </div>
            <div style="margin-top: 1rem; text-align: right;">
                <button class="danger-btn" onclick="deleteHistory('${item.id}')" style="font-size: 0.8rem; padding: 0.3rem 0.6rem;"><i class="fa-solid fa-trash"></i> Delete</button>
            </div>
        `;
        list.appendChild(el);
    });
}

window.deleteHistory = function(id) {
    if(confirm('Delete this entry?')) {
        speechHistory = speechHistory.filter(h => h.id !== id);
        saveHistoryToLocal();
        renderHistory();
        
        // Supabase deletion would go here
    }
};

// Event Listeners Setup
function setupEventListeners() {
    // Mic Button
    document.getElementById('mic-btn').addEventListener('click', toggleRecognition);
    
    // Translate Button
    document.getElementById('translate-btn').addEventListener('click', translateText);
    
    // Type-to-Translate (Enter key)
    document.getElementById('recognized-text').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault(); // Prevent new line
            translateText();
        }
    });
    
    // Swap Languages
    document.getElementById('swap-lang-btn').addEventListener('click', () => {
        const src = document.getElementById('source-lang');
        const tgt = document.getElementById('target-lang');
        const temp = src.value;
        src.value = tgt.value;
        tgt.value = temp;
        
        // If recognition is active, we should restart it to use the new language
        if (recognizing) {
            recognition.stop();
            // Optional: immediately toggle back on once stopped
            setTimeout(toggleRecognition, 500); 
        }
    });
    
    // Stop recognition if the source language changes explicitly
    document.getElementById('source-lang').addEventListener('change', () => {
        if (recognizing) {
            recognition.stop();
        }
    });
    
    // Playback Controls
    document.getElementById('play-btn').addEventListener('click', () => {
        if(synth.paused) {
            synth.resume();
            return;
        }
        const text = document.getElementById('translated-text').value;
        playSpeech(text);
    });
    
    document.getElementById('pause-btn').addEventListener('click', () => {
        if(synth.speaking && !synth.paused) {
            synth.pause();
        }
    });
    
    document.getElementById('resume-btn').addEventListener('click', () => {
        if(synth.paused) {
            synth.resume();
        }
    });
    
    document.getElementById('stop-btn').addEventListener('click', () => {
        synth.cancel();
        document.getElementById('status-indicator').textContent = 'Ready';
        resetPlaybackButtons();
    });
    
    document.getElementById('replay-btn').addEventListener('click', () => {
        const text = document.getElementById('translated-text').value;
        playSpeech(text);
    });
    
    // Speed Slider
    document.getElementById('speed-slider').addEventListener('input', (e) => {
        document.getElementById('speed-value').textContent = parseFloat(e.target.value).toFixed(1) + 'x';
        // If speaking, adjust rate on the fly if supported, or restart (not all browsers support changing rate of active utterance)
    });
    
    // Settings Listeners
    document.getElementById('dark-mode-toggle').addEventListener('change', saveSettings);
    document.getElementById('font-size-select').addEventListener('change', saveSettings);
    document.getElementById('default-speed').addEventListener('input', (e) => {
        document.getElementById('default-speed-val').textContent = e.target.value + 'x';
        saveSettings();
    });
    document.getElementById('preferred-voice').addEventListener('change', saveSettings);
    document.getElementById('openai-api-key').addEventListener('change', saveSettings);
    
    // History Listeners
    document.getElementById('search-history').addEventListener('input', renderHistory);
    document.getElementById('sort-history').addEventListener('change', renderHistory);
    document.getElementById('clear-history-btn').addEventListener('click', () => {
        if(confirm('Are you sure you want to clear all history? This cannot be undone.')) {
            speechHistory = [];
            saveHistoryToLocal();
            renderHistory();
        }
    });
}
