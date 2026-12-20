# Customizing Arpi's Birthday Surprise Website

Everything on this website is editable from one place without touching scene layouts or animation code.

## 1. Adding Authentic Photos, Videos & Music

Because Instagram (`https://www.instagram.com/arpi.ta_cb/`) cannot be accessed directly without login/authorization, add your authorized photos, short videos, and instrumental music into `/public/assets/`:

```text
/public/assets/
  /photos/
    arpi-01.webp
    arpi-02.webp
    arpi-03.webp
    arpi-04.webp
    arpi-05.webp
    arpi-06.webp
  /videos/
    memory-01.mp4
    memory-02.mp4
  /music/
    background-music.mp3
```

- **Instant Browser Preview**: Before copying files, scroll to the bottom footer and click **"Add your photos & music"** to test real images, clips, and audio straight from your device.
- **No Broken Images**: Any photo or video slot that hasn't been supplied yet renders an art-directed keepsake frame automatically.
- **Built-in Gentle Music**: If `background-music.mp3` is omitted, the sound toggle plays a soft, built-in Web Audio music-box lullaby.

## 2. Editing Text, Captions, Dates & Letter

Open `src/config/birthdayContent.ts` to customize:

- **Intro & Reveal**: Greeting, subheading, button label, and reveal message.
- **Gallery**: Photo file paths, captions, short handwritten notes, and presentation style (`arch`, `polaroid`, `editorial`, `wide`).
- **Timeline**: Photo/video items, titles, captions, and optional `date` labels (leave `date: ''` to hide date labels so no dates are invented).
- **Birthday Cake**: Heading, wish message, and button labels.
- **Birthday Letter**: Salutation, paragraphs, closing, and signature.
- **Final Celebration**: Ending message and which photo IDs appear in the closing collage.

## 3. Performance Notes

- Prefer **WebP** or **AVIF** for photos (around 1200–1600px wide).
- Keep timeline videos compressed as **MP4 (H.264)** under 10 MB for smooth mobile playback.
- Videos are muted by default with custom play/pause and mute controls.
