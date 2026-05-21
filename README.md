# Bicol Assistant – Speech Interaction Module

This is a standalone subsystem of the Bicol ↔ English Translation System, developed as a senior capstone project for the University of Nueva Caceres. 

## 🎯 Module Overview
The Speech Interaction Module focuses exclusively on enabling users to communicate through voice rather than manual typing by integrating Speech-to-Text (STT) and Text-to-Speech (TTS) technologies. It allows users to input spoken language and receive translated output through natural audio.

## ✨ Features
- **Speech-to-Text (STT)**: Real-time transcription using Web Speech API.
- **Text-to-Speech (TTS)**: Natural audio playback with customizable speed and voice.
- **Dynamic Translation**: Placeholder translation logic ready for backend engine integration.
- **Modern UI**: UNC-inspired colors, card-based layout, and responsive design.
- **Dark Mode**: Toggleable dark mode for comfortable viewing.
- **History Tracking**: Keeps a record of past translations with searching and sorting.
- **Database Ready**: Pre-configured structure for Supabase PostgreSQL integration.

## 🛠️ Technology Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6)
- **APIs**: Web Speech API (`webkitSpeechRecognition` and `speechSynthesis`)
- **Backend-as-a-Service**: Supabase (PostgreSQL)

## 📂 Project Structure
```text
speech-interaction-module/
│
├── index.html            # Main application UI
├── style.css             # Styling and themes
├── script.js             # Core logic (STT, TTS, DOM manipulation)
├── supabase-config.js    # Database connection and queries
├── README.md             # Documentation
└── assets/               # Images and icons
```

## 🚀 Installation & Usage
1. Clone or download this repository.
2. Open `index.html` in a modern web browser (Google Chrome or Microsoft Edge are highly recommended for full Web Speech API support).
3. Allow microphone permissions when prompted.
4. Select your source and target languages.
5. Click the microphone icon and speak.
6. Click Translate and listen to the audio feedback.

## 🗄️ Supabase Setup
To enable cloud storage for history and settings:
1. Create a project on [Supabase](https://supabase.com).
2. Go to the SQL Editor and run the schema setup (see below).
3. Get your `URL` and `anon key` from Project Settings > API.
4. Open `supabase-config.js` and replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_ANON_KEY`.

### SQL Schema Setup
Run the following SQL commands in your Supabase SQL Editor:
```sql
create extension if not exists pgcrypto;

create table speech_history (
    id uuid primary key default gen_random_uuid(),
    source_language text not null,
    target_language text not null,
    original_text text not null,
    translated_text text not null,
    confidence_score numeric(5,2),
    created_at timestamptz default now()
);

create table user_settings (
    id uuid primary key default gen_random_uuid(),
    dark_mode boolean default false,
    font_size text default 'medium',
    speech_rate numeric(3,2) default 1.00,
    preferred_voice text,
    updated_at timestamptz default now()
);

create table system_logs (
    id uuid primary key default gen_random_uuid(),
    log_type text,
    message text,
    created_at timestamptz default now()
);
```

## 🐛 Troubleshooting
- **Microphone not working?** Ensure you are using Chrome, and check the browser's URL bar for a blocked microphone icon. Click it to grant permissions. Remember that Speech API requires HTTPS or `localhost` to work properly in many browsers. If running locally from `file://`, Chrome usually allows it, but testing via a local server (like Live Server) is recommended.
- **No sound for Text-to-Speech?** Ensure your system volume is up. Sometimes, voices take a moment to load depending on the OS.
- **UI looks broken?** The interface uses CSS Grid and Flexbox; ensure you are using a modern browser.
