# Custom Default Audio Tracks

1. Copy your legally licensed / royalty-free audio files (`.mp3`, `.wav`, `.ogg`, `.m4a`) into this `public/audio/` folder.
2. Register each file in `CUSTOM_STATIC_TRACKS` inside `src/utils/demoAudio.ts`, for example:

```ts
export const CUSTOM_STATIC_TRACKS: readonly PlaylistTrack[] = [
  {
    id: 'static-lofi-study',
    title: 'Lo-Fi Study Beats',
    artist: 'Royalty Free',
    sourceType: 'demo',
    url: '/audio/lofi-study.mp3',
  },
];
```

Files registered here will automatically appear in the default **Focus Ambient (Built-in)** playlist every time Focus Planner loads.
