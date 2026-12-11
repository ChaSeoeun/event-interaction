# Website assets

## Runtime images

- `book-sequence/frame-00.jpg` through `frame-07.jpg`: eight 1536x1024 book-opening photographs. JavaScript selects and blends all eight frames as the user scrolls. Frame 07 also provides the static image for reduced motion and the microphone pixels used in the canvas. The Little Fox logo is already part of these photographs.
- `event-lineart/class-certificate-gift-outline.png`: award certificate and gift.
- `event-lineart/reading-car-on-rails-outline.png`: empty automobile travelling along curved rails.
- `event-lineart/speech-freddy-trophy-outline-v2.png`: Freddy holding a trophy with both paws, without eyewear.
- `event-lineart/dubbing-freddy-microphone-outline-v2.png`: Freddy speaking into a microphone, without eyewear.

The four card illustrations use transparent PNG alpha masks, recolored white at 18% opacity and anchored at each card's lower-right corner.

## Generation records

The images were created with the built-in image_gen tool. Current image filenames and generation prompts are recorded in `book-sequence/manifest.json` and `event-lineart/manifest.json`.

## Font and license

- `pretendard-variable.woff2`: Pretendard v1.3.9, used by styles.css.
- `OFL.txt`: the font's required SIL Open Font License.
- Font source: https://github.com/orioncactus/pretendard
