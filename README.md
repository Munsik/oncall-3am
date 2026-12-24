**English** · [한국어](README.ko.md)

# On Call at 3 A.M.

![A rainy night. A cat sleeps on a green monitor while the phone rings](docs/cover.png)

**[Play](https://munsik.github.io/oncall-3am/?lang=en)** in your browser. No install or sign-in. Turn the sound on.

Customers keep calling: order lookup is down. The monitor says GREEN. The clock runs in real time, and your team lead wants to restart everything. Run commands, answer the phone, find the cause and fix it.

## Cases

| Case | Open | Based on |
|---|---|---|
| 1. But the Screen Says GREEN | [3:07 A.M.](https://munsik.github.io/oncall-3am/?lang=en&case=1) | [Unstable cluster](https://munsik.github.io/engineering-notes/en/operations/07-unstable-cluster/) |
| 2. Eight Minutes to the Weekend | [Friday, 5:52 P.M.](https://munsik.github.io/oncall-3am/?lang=en&case=2) | [Disk full](https://munsik.github.io/engineering-notes/en/operations/04-disk-full/) |
| 3. Closer Than You Think | [Monday, 9:01 A.M.](https://munsik.github.io/oncall-3am/?lang=en&case=3) | [Heavy queries](https://munsik.github.io/engineering-notes/en/operations/06-expensive-queries/) |

A round takes about two minutes. There are 18 endings. Your records stay in your browser.

## What is measured and what is dramatized

- In case 1, the 33 seconds before RED follow two runs on a 3-node Elasticsearch 9.6.0 cluster (32.50 and 32.86 seconds).
- In case 2, the write block follows lab runs that returned 429 at 96.55% and 96.57% disk usage. The game shortens the wait before the block clears.
- Case 3 takes its diagnosis steps and setting behavior from the article.
- Characters, failure counts, heap numbers and the recovery are dramatized.

## Change it

There is no build step. GitHub Pages serves [docs/](docs/) on `main`.

```sh
python3 -m http.server -d docs 8000    # http://127.0.0.1:8000/?lang=en
```

To play all 18 endings in Korean and English automatically, install Playwright and run the test.

```sh
pip install playwright && playwright install chromium
python3 tests/endings.py
```

| File | What it holds |
|---|---|
| [docs/game.js](docs/game.js) | The cases (`EP1`, `EP2`, `EP3`), screens and sound effects. Add a new case to `EPS` |
| [docs/en.js](docs/en.js) | English text, keyed by the Korean source. If you change the Korean, change the key too |
| [sound/lines.json](sound/lines.json) | Dialogue in both languages. Record it again with [sound/render.py](sound/render.py) |

## Voices and license

**Every character voice is AI-generated**, made with [Supertonic 3](https://huggingface.co/Supertone/supertonic-3). The model is not in this repository and has its own [OpenRAIL-M](https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE) terms. If you reuse the audio, say that it is AI-generated.

The code is under the [MIT License](LICENSE). This is an independent learning project. Product names belong to their owners.
