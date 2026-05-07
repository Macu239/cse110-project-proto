# Monster Image Assets

Drop PNG or WebP files here to replace a monster's CSS art with a custom image.

## How to Add an Image

1. Place your file in this folder (e.g. `goblin.png`)
2. Open `data/monsters.json`
3. Find the monster entry (e.g. `"id": "goblin"`)
4. Set `"imageSrc": "/assets/monsters/goblin.png"`

The game will automatically render the image instead of CSS art. To revert, set `"imageSrc": null`.

## Image Requirements

| Requirement | Value |
|---|---|
| Format | PNG or WebP |
| Background | Transparent |
| Minimum size | 200 × 200 px |
| Aspect ratio | Square (1:1) |
| Facing | Monster faces **left** (toward the player) |

## Style Notes

- The game applies CSS filters on hit and attack — pure white or very bright images will wash out
- Pixel art works well with `image-rendering: pixelated` (already applied)
- Painted and vector art also work
- Keep file sizes small for fast loads

## Monster IDs

| ID | Stage | Default design |
|---|---|---|
| `goblin` | 1 | Small green body, beady eyes |
| `skeleton` | 2 | White/grey, hollow eye sockets |
| `spider` | 3 | Oval body, multiple legs, purple |
| `slime` | 4 | Wide flat body, no defined eyes |
| `knight` | 5 | Square body, visor slit, metallic blue |
| `wizard` | 6 | Tall body, pointed hat, star accents |
| `lich` | 7 | Skull-shaped, glowing void eyes, purple aura |
| `drake` | 8 | Elongated, wing-fins, orange-red |
| `shadow` | 9 | Near-invisible, blurred, dark |
| `demon` | 10 | Largest, most detailed (original CSS art) |
