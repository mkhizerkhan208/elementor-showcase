# Elementor showcase

Two concept websites built with the **free** version of Elementor, plus custom Elementor widgets for the parts Elementor does not have. Every heading, paragraph, colour and section can be edited in the normal Elementor editor.

| | Live preview | Open in WordPress |
|---|---|---|
| **Sollaus**: seven glass cabins in the polar night | [sollaus.axelinksystems.com](https://sollaus.axelinksystems.com) | [Try it in Playground](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/mkhizerkhan208/elementor-showcase/main/sollaus/blueprint-live.json) |
| **Pipwire**: trading servers next door to your broker | [pipwire.axelinksystems.com](https://pipwire.axelinksystems.com) | [Try it in Playground](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/mkhizerkhan208/elementor-showcase/main/pipwire/blueprint-live.json) |

Both businesses are fictional. The live previews are static snapshots, so they open quickly and their forms store nothing. The Playground links start a full WordPress with Elementor in your browser, which takes a minute or two.

![Sollaus](previews/sollaus-overview.jpg)
![Pipwire](previews/pipwire-share.jpg)

## Sollaus

Scrolling the page is one night at the cabins, from 15:00 to 10:30.

- The sky, aurora, stars, mountains, fjord and cabins are drawn live with Three.js and shaders. There are no photos or video.
- A slider changes the aurora from 0 to 9. Holding a button opens a camera shutter and the stars draw circles.
- The booking form shows every night of the season with its moon phase.

## Pipwire

- A 3D cable grows longer and more tangled the further you are from your broker, and a trade runs along it in slow motion.
- A to-scale tape shows 80 milliseconds. A 3D rack server comes apart as you scroll.
- Market sessions are drawn on the visitor's own clock.

## What is in each plugin

`<site>/plugin/<site>-core` is a normal WordPress plugin:

- custom Elementor widgets with their own controls
- global colours and typography set in the Elementor kit
- header and footer as Elementor templates
- an enquiry form with validation, a spam trap and an hourly limit
- demo pages that can be imported again from **Tools**

Both sites use native scrolling, respect the reduced motion setting, host their own fonts, and have layouts for phone and tablet.

## Build

```
npm install
node build/build.mjs            # builds both plugins
```

To install one by hand: zip the `<site>-core` folder, activate it next to Elementor and the Hello Elementor theme, then run **Tools → Sollaus demo** or **Tools → Pipwire demo**.

`build/test.mjs`, `build/phone.mjs` and `build/perf.mjs` check a running copy on desktop and phone sizes and measure scrolling.

## Credits

Elementor and Hello Elementor (GPL) are not included in this repository. [Three.js](https://threejs.org) is MIT licensed. The fonts, Geologica and Schibsted Grotesk, use the SIL Open Font License. The plugin code is GPL-2.0-or-later.

Designed and built by Muhammad Khizr Khan, [Axelink Systems](https://axelinksystems.com).
