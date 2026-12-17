# The Longest Night

*A ten-second question shouldn’t cost you a night’s sleep.*

A 30-second director’s treatment for a hotel’s 24/7 customer support assistant on WhatsApp. This independent campaign concept uses a fictional hotel and a staged conversation.

[Widescreen film](media/film.mp4) · [Vertical film](media/vertical.mp4) · [Storyboard PDF](storyboard.pdf)

![Arjun drawing the quilt over his sleeping daughter Tara](media/06.webp)

## The idea

“Your turn, Papa.” Tara closes her father’s eyes with her hand. The moment she lets go, they open again.

Tomorrow, Arjun and Tara will arrive at their hotel at 2 AM. The booking says check-in ends at 11 PM. He hesitates over the call button and puts the phone down. By dawn, Tara has slept through the night. Arjun has spent it rehearsing a question.

The film rewinds to the same phone, the same room and a second chance. This time Arjun sees the hotel’s WhatsApp assistant. “Can we check in at 2 AM?” The reply tells him which bell to ring. We return to the opening close-up. This time he closes his own eyes.

## Creative process

- **Start with the gesture.** Matching close-ups give the film its beginning and ending. Arjun’s relief is a breath and the small act of pulling up Tara’s quilt.
- **Keep the room familiar.** Character and lighting studies established the Bengaluru bedroom, packed bags, drawing of an aeroplane and little stars on Tara’s sleeve. One star returns on the end card.
- **Give the night a rhythm.** A locked camera lets Arjun’s changing posture and the shift from amber to dawn blue carry the passage of time. The rewind runs for two seconds. Fabric sounds reverse with it.
- **Make the answer easy to read.** The booking establishes the arrival time before the problem unfolds. The portrait edit moves the clock above the bed and gives the WhatsApp exchange the full width of the frame.

Both films are **timed storyboards** with temporary stereo sound design. The planned whisper appears as a subtitle. The on-screen messages are part of the edit, with no live messaging integration.

## Explore the treatment

- Play either 30-second cut, scrub the timeline or jump directly to any of eight storyboard frames.
- Switch between 16:9 and 9:16 at the same point in the film, including while paused.
- Compare the bedroom at three times of night, enlarge the cast references and explore the production notes.
- Open the eight-page PDF for shot timing, camera direction and sound cues.

| Player key | Action |
| --- | --- |
| K | Play or pause |
| ← / → | Move back or forward three seconds |
| M | Mute or unmute |
| F | Toggle fullscreen where supported |
| Esc | Leave fullscreen or close the player |

## Run locally

Open `index.html` directly in a modern browser, or run this command from the repository root with Python 3 installed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [http://127.0.0.1:8000](http://127.0.0.1:8000) and select **Watch film**. Stop the server with Ctrl+C. The site uses relative paths and ships with all its assets. It needs no build step, API keys or package installation.

## Tools and files

| Component | How it was made |
| --- | --- |
| Story and visual development | ChatGPT for concept and script development. OpenAI image generation for character studies, lighting references and storyboard artwork. |
| Film and sound | Python, NumPy and SciPy for temporary sound design. FFmpeg for motion, transitions, audio sync and H.264/AAC encoding at 24 fps. |
| Website | Codex with HTML, CSS and JavaScript. `index.html` contains the treatment, `style.css` handles responsive layouts and `app.js` manages chapters and playback. |
| Media | `media/` contains the two MP4 edits and WebP imagery. `star.svg` is the site icon. |
| Storyboard | `storyboard.pdf` was laid out with ReportLab and optimised with PyMuPDF. |

## Hosting

The site can be served from the root of the `main` branch on [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Keep `index.html`, `storyboard.pdf` and the `media/` folder together. The empty `.nojekyll` file allows direct static publication.
