# Supreme Configurator — Landing Page

A simple, self-contained static landing page: the Supreme logo, a centered banner, and the two
vehicle videos auto-playing in rounded black boxes on either side. White, grounded, Supreme colors.

No build step and no external connections (Manrope is self-hosted in `fonts/`).

## Run

- **Easiest:** open `index.html` in a browser.
- **Or serve the folder** with any static server, e.g.:

  ```bash
  python -m http.server 8000
  # then open http://localhost:8000
  ```

## Files

```
index.html            # the page
styles.css            # styles
logo.svg / favicon.svg
fonts/                # self-hosted Manrope (400/600/700)
Commercial Alpha.mp4  # left video
Passenger Alpha.mp4   # right video
```
