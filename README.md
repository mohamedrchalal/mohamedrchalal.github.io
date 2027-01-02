# Mohamed Chalal's portfolio

[mohamedrchalal.com](https://mohamedrchalal.com/)

A hummingbird you browse by dragging its wing. Each stop on the arc opens a project with something to try: answer a coding agent that waits for you, make a four-bar song, compare a cut with a dissolve, play a cat, or write on the light in Still Water.

The page is one HTML file with no framework or packages, and it loads nothing else but its icon. Outbound project links are the only thing that needs a connection.

## Run it

Open `index.html` in a browser. To change something, edit the source and run `node build.cjs` with Node.js 18 or later.

## How it is put together

- [`shell/`](shell) draws the bird, the reel and the flight between pages, and handles sound and navigation.
- [`experiences/`](experiences) holds one folder per project. Each builds to a page that works by itself. Only the open page is mounted, in a frame of its own.
- [`manifest.json`](manifest.json) sets the order.
- [workctl](experiences/workctl) plays a short story in a concept of Task braids, a view of the tasks that coding agents share, with a made-up project. The tree, strands, progress and questions are in the real view. Voice channels, streams and direct messages are not built yet.
- [BeatFarmer](experiences/beatfarmer) plays a small song with the drum recipes, voices and song rules of [BeatFarmer Studio](https://github.com/mohamedrchalal/beatfarmer-studio). All of it is synthesized on the page.
- [Still Water](experiences/still-water) works out how a sheet of water has to be shaped so that the light falling through it draws a picture on the wall. It runs on WebGL2, with a Canvas version for computers without it.

Every project has an address, such as `/#beatfarmer`, so the browser's Back button and shared links work. [`404.html`](404.html) answers for any other path.

It works by keyboard and touch, and has a version with less motion for people who ask their system for that.

## Addresses

- The site's own address is `site` at the top of [`build.cjs`](build.cjs). It goes into the link preview and the canonical link. [`preview.jpg`](preview.jpg) is the picture shown when someone shares the link.
- The BeatFarmer address is the "Open BeatFarmer" link in [`experiences/beatfarmer/entry.html`](experiences/beatfarmer/entry.html).

Run `node build.cjs` after changing either one.

## Credits

Designed and directed by Mohamed Chalal. Built with coding agents (Claude Code and Codex).

The fonts Alexandria, Michroma and Mona Sans are used under the [SIL Open Font License](experiences/still-water/fonts/OFL.txt).
