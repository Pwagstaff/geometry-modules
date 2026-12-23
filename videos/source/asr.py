import sherpa_onnx,soundfile as sf,sys,numpy as np,subprocess,io
D='/home/claude/v3/sherpa-onnx-whisper-base.en/base.en-'
R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=D+'encoder.int8.onnx',decoder=D+'decoder.int8.onnx',tokens=D+'tokens.txt',num_threads=2)
def hear(a,r):
    s=R.create_stream();s.accept_waveform(r,a.astype('float32'));R.decode_stream(s);return s.result.text.strip()
if __name__=='__main__':
    for f in sys.argv[1:]:
        a,r=sf.read(f);print(f,hear(a,r))
