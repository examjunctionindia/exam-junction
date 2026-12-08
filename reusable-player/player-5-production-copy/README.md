# Reusable Player — Production Player 5 Copy

This package is a separate copy of the current Exam Junction production Player 5 source, created on 2026-12-08 from `main`.

## Package files
- `assets/css/player-5.css` — copied Player 5 styles, renamed to the isolated `ejr5-` CSS namespace.
- `assets/js/player-5.js` — copied Player 5 behavior, with a separate global API: `window.EJReusablePlayer`.

The original Player 5 files and production branch were not edited. This package is on branch `reusable/player-5-production-copy-2026-12-08`.

## Integration (plain HTML website)

1. Copy the `reusable-player/player-5-production-copy/` folder into the target website.
2. Add these tags to the page. Adjust paths if the folder is placed elsewhere:

```html
<link rel="stylesheet" href="/reusable-player/player-5-production-copy/assets/css/player-5.css">
<script src="/reusable-player/player-5-production-copy/assets/js/player-5.js" defer></script>
```

3. Use a trigger button and pass the target site's own YouTube video ID:

```html
<button type="button" id="lecture-play">Play lecture</button>
<script>
  document.getElementById("lecture-play").addEventListener("click", function () {
    window.EJReusablePlayer.open({
      videoId: "YOUR_YOUTUBE_VIDEO_ID",
      title: "Lecture title",
      subtitle: "Your website name",
      triggerElement: this
    });
  });
</script>
```

## Host-site data
Provide `videoId`, `title`, and `subtitle` from the target site's own lecture/batch data. Do not hardcode Exam Junction batch data into this package.

## Runtime dependency
The player loads the official YouTube IFrame Player API from `https://www.youtube.com/iframe_api`. The host page must allow YouTube embeds and load external scripts. YouTube videos whose owners disable embedding will not play.

## Notes
- This is a source copy, not yet a verified cross-site test.
- Check the copied source's remaining host-brand labels/URLs before using on a different brand; provide the target site's own subtitle and any brand assets.
- Do not merge this branch into production until reviewed and tested.
