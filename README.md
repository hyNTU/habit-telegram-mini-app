# Atomic Habits Telegram Mini App

A beautiful, aesthetic habit tracker Mini App for Telegram, built on Atomic Habits principles.

## Features
- Soft natural pastel design with cursive headers
- Customizable tags (Health, Personal Growth, etc.)
- Identity-based habits ("I am the kind of person who...")
- Daily / Weekly / Monthly habits with target counts
- Easy check-off and remaining progress
- Atomic Habits prompts: Obvious, Attractive, Easy

## Setup
```bash
npm install
npm run dev
```

For Telegram:
1. Create a bot with @BotFather
2. Use `/newapp` and set the Mini App URL to your deployed Vercel URL
3. Open from the bot

Data is stored in localStorage for this starter. You can later connect Supabase.

## Deploy
```bash
npm run build
# Deploy the `dist` folder to Vercel
```
