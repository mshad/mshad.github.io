# Matthias Markowski · A dive through the portfolio

This project reinterprets [Matthias Markowski’s portfolio](https://mshad.github.io/) as an interactive descent. The reference supplies the identity, career facts, projects and contact information. Project galleries load images from the reference site. Original procedural illustrations serve as fallbacks. The underwater scene is generated locally.

## Run locally

Use Node.js 24 and npm. From this folder, run

```sh
npm ci
npm run dev
```

Open [the portfolio](http://127.0.0.1:5173/). Saving a file in `src/` triggers a rebuild. Refresh the browser to see the result.

Once the dependencies are installed, you can also run `node scripts/site.mjs` directly. Pass `--port 8080` to change the port.

- `npm run check` checks the TypeScript sources.
- `npm run build` writes a static site to `dist/`. Serve this folder over HTTP or HTTPS.

## Portfolio

- `src/angler.ts` builds an anglerfish from Gaussian clouds and curved strands, binding each splat to the swimming rig in `src/swim.ts`. The tail swings in depth, the fins paddle, the jaw and gills breathe, and the glowing lure trails the head. The vertex shader applies each pose to both the splat centers and their axes. The projected profile is designed for a side view.
- `src/ocean.ts` draws shafts of light, ripples, swimming shoals and drifting particles. Each particle has a depth, speed and phase that affect its drift, brightness and parallax.
- In `src/dive.ts`, the anglerfish tilts nose-down and sinks as you leave the introduction. The jellyfish rises from below, dips into the lower half of the screen, then swims up past the top. Each bell contraction adds a small lift. Scroll up to reverse the journey. Reduced motion slows the idle loop and limits banking and parallax.
- `src/medusa.ts` animates the jellyfish with a contraction wave that runs from its bell to its tentacles. Where supported, `src/medusa-worker.ts` renders it on an OffscreenCanvas.
- In Skills, `src/bathydevius.ts` sends a swimming wave from the sea slug’s translucent hood to its fingered tail. The folds around the foot flex separately. The model draws on [MBARI’s observations of Bathydevius caudactylus](https://www.mbari.org/news/mbari-researchers-discover-remarkable-new-swimming-sea-slug-in-the-deep-sea/).
- In Contact, the mantis shrimp walks across the reef and pauses to look around. Move the pointer or tap near it to draw it closer. A punch sends out a pressure ring and rising bubbles. Reduced motion softens the burst and removes the recoil. Four pairs of feeding limbs pass a glowing copy of the pointer up to its mouth. `src/shrimp.ts` controls the gait, turn, strike and feeding sequence. `src/shrimp-view.ts` moves a separate canvas every display frame so the shrimp can move smoothly while the reef renders at a lower rate.
- `src/portfolio.ts` renders inline project galleries and descriptions, the biography and timeline. `src/content.ts` holds the editable project and career data. `src/art.ts` generates a fallback illustration when project images are unavailable. The browser runs this work in `src/illustration-worker.ts` when it supports OffscreenCanvas.

## How it works

- `src/cloud.ts` packs each Gaussian into 12 floating-point values. The shape uses a radial standard deviation and a vector that elongates it along a curve. Its covariance is σ²I + vvᵀ.
- `src/jelly.ts` and `src/angler.ts` generate positions, shapes, colors, opacities and absorption values. Color is independent of the viewing direction. Lower absorption gives some layers a glow.
- `src/renderer.ts` uses WebGL 2 directly. It sorts splats back to front in depth bins when the camera rotates. The vertex shader projects each covariance into screen space, computes the ellipse axes and stretches an instanced quad along those axes. The fragment shader evaluates the Gaussian falloff and blends it into the frame.
- `src/software.ts` draws the same data on the CPU when WebGL 2 is unavailable. In this mode the portfolio uses `src/swim-worker.ts` to rasterize the moving fish in the background on browsers with OffscreenCanvas. The main thread displays the latest finished pose while continuing to animate the water.
