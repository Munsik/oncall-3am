"""대사를 녹음해 docs/voice.mp3, docs/voice-en.mp3, docs/voice.js를 만든다.

    pip install sherpa-onnx numpy
    python3 sound/render.py <Supertonic 3 모델 폴더>

모델 폴더에는 sherpa-onnx용으로 변환한 Supertonic 3 파일 7개가 있어야 한다. FFmpeg도 필요하다.
대사는 sound/lines.json에서 고친다. ko_say, en_say는 화면과 다르게 읽어야 할 때만 쓴다.
"""
import json, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np
import sherpa_onnx as so

ROOT = Path(__file__).resolve().parent.parent
RATE = 44100
data = json.loads((ROOT / 'sound/lines.json').read_text(encoding='utf-8'))
model = Path(sys.argv[1])
cfg = so.OfflineTtsConfig()
cfg.model = so.OfflineTtsModelConfig()
cfg.model.supertonic = so.OfflineTtsSupertonicModelConfig(*[str(model / f) for f in (
    'duration_predictor.onnx', 'text_encoder.onnx', 'vector_estimator.onnx',
    'vocoder.onnx', 'tts.json', 'unicode_indexer.bin', 'voice.bin')])
cfg.model.num_threads = 2
tts = so.OfflineTts(cfg)


def speak(text, who, lang):
    voice, speed = data['voices'][who]
    g = so.GenerationConfig()
    g.sid, g.speed, g.num_steps, g.extra = voice, speed * (.98 if lang == 'en' else 1), 14, {'lang': lang}
    x = np.array(tts.generate(text, g).samples, np.float32)
    on = np.where(abs(x) > .012)[0]
    x = x[max(0, on[0] - 900):on[-1] + 2600]
    x = np.tanh(x * (.12 / np.sqrt((x[abs(x) > .02] ** 2).mean())) * 1.05) / 1.05
    x[:500] *= np.linspace(0, 1, 500)
    x[-900:] *= np.linspace(1, 0, 900)
    return x


def render(lang, target):
    out, index, pos, bed, k = [], {}, 0, np.zeros(RATE * 15, np.float32), 0
    gap = np.zeros(RATE // 5, np.float32)
    for line in data['lines']:
        x = speak(line.get(lang + '_say') or line[lang], line['who'], lang)
        if line['id'][0] == 'b':  # 뒤에 깔리는 콜센터 소리
            for q in range(2):
                n = np.arange(o := int(((k * 2.3 + q * 7.4) % 15) * RATE), o + len(x)) % len(bed)
                bed[n] += x * .5
            k += 1
            continue
        index[line['id']] = [round(pos / RATE, 3), round(len(x) / RATE, 3)]
        out += [x, gap]
        pos += len(x) + len(gap)
    index['bed'] = [round(pos / RATE, 3), 15.0]
    pcm = np.clip(np.concatenate(out + [bed, gap]), -1, 1)
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        with wave.open(f.name, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
            w.writeframes((pcm * 32000).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f.name, '-ar', '24000',
                        '-c:a', 'libmp3lame', '-b:a', '48k', str(target)], check=True)
    return index


vox = {'ko': render('ko', ROOT / 'docs/voice.mp3'), 'en': render('en', ROOT / 'docs/voice-en.mp3')}
shown = {l['ko']: l['id'] for l in data['lines'] if l['id'][0] not in 'mxebk' or l['id'] == 'k1'}
ends = {l['id']: [l['who'], l['ko']] for l in data['lines'] if l['id'][0] == 'e'}
j = lambda x: json.dumps(x, ensure_ascii=False)
rows = lambda d: '{\n' + ',\n'.join('  ' + j(k) + ': ' + j(v) for k, v in d.items()) + '\n}'
(ROOT / 'docs/voice.js').write_text(
    '// sound/render.py가 만듭니다. 직접 고치지 마세요.\n'
    '// VOX: 언어별 mp3에서 대사가 시작하는 초와 길이\n'
    '// VM: 화면 문장 -> 대사 id, EN: 결말 전화 (인물, 문장)\n'
    f'const VOX = {j(vox)};\nconst VM = {rows(shown)};\nconst EN = {rows(ends)};\n', encoding='utf-8')
