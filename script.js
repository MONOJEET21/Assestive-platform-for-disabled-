const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const output = document.getElementById("output");
const languageSelect = document.getElementById("language");
const bars = document.querySelectorAll(".audio-wave span");

let recognition;
let audioContext;
let analyser;
let microphone;
let dataArray;
let animationId;
let isListening = false;

/* SPEECH RECOGNITION */
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

recognition = new SpeechRecognition();
recognition.continuous = true;
recognition.interimResults = true;

/* START LISTENING */
startBtn.onclick = async () => {
  if (isListening) return;

  recognition.lang = languageSelect.value;
  recognition.start();
  isListening = true;

  startBtn.innerText = "🎤 Listening...";

  /* AUDIO CONTEXT */
  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

  microphone = audioContext.createMediaStreamSource(stream);
  analyser = audioContext.createAnalyser();
  analyser.fftSize = 64;

  dataArray = new Uint8Array(analyser.frequencyBinCount);
  microphone.connect(analyser);

  animateWave();
};

/* STOP LISTENING */
stopBtn.onclick = () => {
  recognition.stop();
  stopAudio();
};

/* SPEECH RESULT */
recognition.onresult = (event) => {
  let text = "";
  for (let i = 0; i < event.results.length; i++) {
    text += event.results[i][0].transcript;
  }
  output.innerText = text;
};

/* STOP AUDIO */
function stopAudio() {
  isListening = false;
  startBtn.innerText = "▶ Start Listening";

  if (audioContext) {
    audioContext.close();
    cancelAnimationFrame(animationId);
  }

  bars.forEach(bar => bar.style.height = "20px");
}

/* REAL AUDIO VISUALIZER */
function animateWave() {
  animationId = requestAnimationFrame(animateWave);

  analyser.getByteFrequencyData(dataArray);

  bars.forEach((bar, index) => {
    const value = dataArray[index % dataArray.length];
    const height = value + 20;
    bar.style.height = height + "px";
  });
}

/* AUTO STOP */
recognition.onend = stopAudio;
