# Goodday Safe Home

A small, offline desktop video player for episode files **you already own**. Dark glass look, episode list with search, resume where you stopped, subtitles, autoplay next, and a built-in settings panel.

> Unofficial fan project for watching *Nana* (Ai Yazawa). Not affiliated with the creators or studio; no official artwork is included, so add your own wallpapers.
>
> This app does not stream, download or host any content. You supply your own video files.

## Features
- Episode list with search, progress bars and resume
- `.srt` / `.vtt` subtitles (same file name as the video)
- Autoplay next episode, ±10s skip, playback speed
- **Settings**: welcome name, UI density, font scale, font picker, glass opacity, wallpaper / color / gradient background, Nana-inspired themes (Black Stones, Hachi, Trapnest, Apt. 707) plus Lotus and Ocean, and a see-through glass window mode (Windows 11)
- Optional Discord Rich Presence

## Roadmap
- [x] Watch: local episodes, subtitles, themes
- [ ] Home screen with continue watching
- [ ] Manga reader for your own CBZ / image folders

## Use it
1. Download the latest `.zip` from **Releases** and extract it.
2. Put your episodes (MP4, M4V, WebM, MKV, MOV) in the `Episodes` folder next to the app.
3. Run `Goodday Safe Home.exe`.

## Develop
```bash
npm install
npm start        # run in dev (episodes go in ./Episodes)
npm run dist     # build a Windows zip into ./dist
```

## Discord Rich Presence (optional)
Copy `discord.example.json` to `discord.json`, next to the app, and paste your Discord Application ID. `discord.json` is git-ignored.

## Release
```bash
git tag v1.0.0 && git push --tags
```
GitHub Actions builds the zip and attaches it to a new Release.

## License
MIT. See [LICENSE](LICENSE).
