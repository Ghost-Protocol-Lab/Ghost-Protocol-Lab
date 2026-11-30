# Ghost Protocol Labs: organization profile and website

This is the special `.github` repository for the [Ghost Protocol Labs](https://github.com/Ghost-Protocol-Lab) GitHub organization. It holds two things:

| Path | What it is |
|---|---|
| `profile/README.md` | The README shown on the organization's public profile page. |
| `profile/assets/` | The ghost-themed SVG art used by that README (hero, section headers, divider, footer). |
| `docs/` | The Ghost Protocol Labs website in the same graveyard theme. Twelve pages: `index`, `about`, `services`, `pricing`, `sample-reports`, `tools`, `free`, `events`, `contact`, `past-engagements`, `trophy-room` and `achievements`. `docs/downloads/` holds the four mock sample reports, `docs/js/events-data.js` is where events are added, and `css/`, `js/` and `assets/` hold the rest. Plain HTML, no build step. |
| `scripts/make_assets.py` | Regenerates every SVG in `profile/assets/` and the social-share image `docs/assets/og-image.png`. Python 3, standard library only. |
| `scripts/theme.py` | Shared palette, fonts and drawing helpers for the generator. |

Website: <https://ghost-protocol-lab.github.io/Ghost-Protocol-Lab/>

See [SETUP.md](SETUP.md) for how to publish the profile, put the website online and maintain both.
