# PetAdopt

A cross-platform pet adoption mobile app built with **Expo**, **React Native**, and **Firebase**. Browse adoptable pets, chat with shelters, and manage your adoption journey — all from your phone.

## Tech Stack

- **Framework** — [Expo](https://expo.dev) 52 + React Native
- **Language** — TypeScript
- **Navigation** — Expo Router (file-based routing)
- **Auth** — [Clerk](https://clerk.com) (with passkey support)
- **Database** — Firebase Firestore + [Supabase](https://supabase.com)
- **UI Library** — React Native Paper (Material Design)
- **Animations** — React Native Reanimated
- **Internationalization** — i18next + react-i18next
- **Chat** — React Native Gifted Chat

## Features

- 🐾 Browse adoptable pets with rich profiles
- 🔐 Authentication via Clerk (email, social, passkeys)
- 💬 In-app chat with shelters using Gifted Chat
- 📸 Image picker for pet photos and profiles
- 🌍 Multi-language support (i18next)
- 🎨 Material Design UI with React Native Paper
- 📱 Cross-platform: iOS, Android, and Web
- 🔄 Smooth animations with Reanimated

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator / Android Emulator or [Expo Go](https://expo.dev/go)

### Installation

```bash
# Clone the repo
git clone https://github.com/FidaaYl/PetAdopt-Project.git
cd PetAdopt-Project

# Install dependencies
npm install

# Start the development server
npx expo start
```

### Environment Setup

Create a `.env` file in the project root with your API keys:

```env
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Project Structure

```
PetAdopt-Project/
├── app/                 # Expo Router screens & layouts
├── components/          # Reusable UI components
├── config/              # App configuration
├── constants/           # Theme & app constants
├── Shared/              # Shared utilities
├── assets/              # Images, fonts & static files
└── tsconfig.json        # TypeScript configuration
```

## License

This project is for personal/educational use.
