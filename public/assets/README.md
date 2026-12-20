# Birthday Surprise Assets — Manual Placement Guide

Because Instagram profiles cannot be accessed automatically without login/authorization, place your authorized photographs, videos, and music files into these exact paths:

```text
/public/assets/
  /photos/
    arpi-01.webp   (Used in Birthday Reveal background & Gallery)
    arpi-02.webp   (Gallery — Editorial Portrait)
    arpi-03.webp   (Gallery — Polaroid Frame)
    arpi-04.webp   (Gallery — Wide Showcase)
    arpi-05.webp   (Gallery — Soft Arch Portrait)
    arpi-06.webp   (Gallery — Polaroid Frame & Final Collage)
  /videos/
    memory-01.mp4  (Optional short video clip for Timeline)
    memory-02.mp4  (Optional short video clip for Timeline)
  /music/
    background-music.mp3  (Optional instrumental background track)
```

## Tips
- **Photos**: WebP or AVIF recommended (JPG/PNG also work if you update the filenames in `src/config/birthdayContent.ts`).
- **Videos**: Short MP4 clips compressed under 10 MB for fast mobile loading. Videos stay muted by default with custom play/pause controls.
- **Music**: A soft, royalty-free instrumental MP3 track. If omitted, the website automatically plays a gentle built-in music-box melody when the visitor turns music on.
- **Captions & Letter**: Edit all text, titles, dates (optional), and the birthday letter in `src/config/birthdayContent.ts`.

You can also click **"Add Your Photos & Music"** in the footer of the website to preview local files straight from your phone or computer before copying them into this folder.
