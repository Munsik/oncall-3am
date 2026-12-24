[English](README.md) · **한국어**

# 새벽 3시 장애 당직

![비 오는 밤, 초록색 모니터 위에서 고양이가 자고 휴대폰이 울립니다](docs/cover.png)

**[플레이하기](https://munsik.github.io/oncall-3am/?lang=ko)** · 설치나 로그인 없이 브라우저에서 합니다. 소리를 켜고 하세요.

주문 조회가 안 된다는 전화가 쏟아집니다. 그런데 모니터는 GREEN입니다. 시간은 실제로 흐르고, 팀장은 재시작하자고 합니다. 명령을 실행하고, 전화에 답하고, 원인을 찾아 복구하세요.

## 사건

| 사건 | 바로 열기 | 바탕이 된 글 |
|---|---|---|
| 1. 화면은 GREEN인데 | [새벽 3시 7분](https://munsik.github.io/oncall-3am/?lang=ko&case=1) | [불안정한 클러스터](https://munsik.github.io/engineering-notes/operations/07-unstable-cluster/) |
| 2. 퇴근 8분 전 | [금요일 17시 52분](https://munsik.github.io/oncall-3am/?lang=ko&case=2) | [디스크 부족](https://munsik.github.io/engineering-notes/operations/04-disk-full/) |
| 3. 범인은 가까이에 | [월요일 9시 1분](https://munsik.github.io/oncall-3am/?lang=ko&case=3) | [무거운 query](https://munsik.github.io/engineering-notes/operations/06-expensive-queries/) |

한 판은 2분 안팎이고 결말은 모두 18개입니다. 기록은 브라우저에만 저장됩니다.

## 실측과 각색

- 사건 1에서 RED가 되기까지 걸리는 33초는 Elasticsearch 9.6.0 노드 3대에서 두 번 잰 값(32.50초, 32.86초)을 따랐습니다.
- 사건 2의 쓰기 차단은 사용률 96.55%와 96.57%에서 429가 난 실측을 따랐습니다. 차단이 풀리는 시간은 게임에 맞게 줄였습니다.
- 사건 3은 진단 순서와 설정의 동작을 글에서 가져왔습니다.
- 등장인물, 실패 건수, heap 수치, 복구 과정은 각색했습니다.

## 고치기

빌드 단계는 없습니다. `main`의 [docs/](docs/)가 GitHub Pages로 바로 서비스됩니다.

```sh
python3 -m http.server -d docs 8000    # http://127.0.0.1:8000/?lang=ko
```

결말 18개를 한국어와 영어로 모두 플레이해 보는 테스트도 있습니다. Playwright를 설치하고 실행합니다.

```sh
pip install playwright && playwright install chromium
python3 tests/endings.py
```

| 파일 | 내용 |
|---|---|
| [docs/game.js](docs/game.js) | 사건(`EP1`, `EP2`, `EP3`)과 화면, 효과음. 새 사건은 `EPS`에 추가합니다 |
| [docs/en.js](docs/en.js) | 영어 번역. 한국어 원문을 바꾸면 왼쪽 문장도 함께 바꿉니다 |
| [sound/lines.json](sound/lines.json) | 두 언어의 대사. [sound/render.py](sound/render.py)로 다시 녹음합니다 |

## 음성과 라이선스

**등장인물의 목소리는 모두 AI로 만든 음성입니다.** [Supertonic 3](https://huggingface.co/Supertone/supertonic-3)로 합성했습니다. 모델은 이 저장소에 없고, [OpenRAIL-M](https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE) 조건을 따릅니다. 음성 파일을 다른 곳에 쓸 때도 AI 음성임을 밝혀 주세요.

코드는 [MIT License](LICENSE)입니다. 개인 학습 프로젝트이며 제품 이름은 각 소유자의 상표입니다.
