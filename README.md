# The Plot

The Plot is a warm, storybook-style tablet puzzle game built for a short morning ritual. The player studies a lush garden, solves memory and pattern puzzles inside it, and watches the plot grow over time.

## What is in this build

- React + Vite app with Zustand state management
- Canvas-rendered garden scenes with seasonal atmosphere
- A session flow built around:
  - morning greeting
  - study the garden
  - night transition
  - daily puzzle rounds
  - garden reward moment
- Puzzle types including:
  - Something Moved
  - Who Visited
  - The Path
  - Odd Visitor
  - Shadow Match
  - Yesterday's Harvest
  - The New Rule
  - Count the Flock
  - The Recipe
  - The Bee's Route
  - The Neighbour recall mechanic

## Run locally

Prerequisites: Node.js

1. Install dependencies:
   `npm install`
2. Start the app:
   `npm run dev -- --host 127.0.0.1 --port 3000`
3. Open:
   `http://127.0.0.1:3000`

## Notes

- Player garden progress is stored locally with `localStorage`
- `.env.example` is included if you want to wire in additional AI features later
