/* =========================================================
   anthem-player.js — custom audio player on anthem.html
   ========================================================= */
(function () {
  'use strict';

  var audio = document.getElementById('anthemAudio');
  var playBtn = document.getElementById('anthemPlayBtn');
  var playIcon = document.getElementById('anthemPlayIcon');
  var progressTrack = document.getElementById('anthemProgressTrack');
  var progressFill = document.getElementById('anthemProgressFill');
  var timeCurrent = document.getElementById('anthemTimeCurrent');
  var timeTotal = document.getElementById('anthemTimeTotal');

  if (!audio || !playBtn) return;

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function setIcon(playing) {
    if (!playIcon) return;
    playIcon.classList.toggle('fa-play', !playing);
    playIcon.classList.toggle('fa-pause', playing);
    playBtn.setAttribute('aria-label', playing ? 'Pause school anthem' : 'Play school anthem');
  }

  playBtn.addEventListener('click', function () {
    if (audio.paused) {
      /* If assets/audio/anthem.mp3 is missing or fails, play() rejects — swallow it */
      var p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () { /* silent — no audio file yet */ });
      }
    } else {
      audio.pause();
    }
  });

  audio.addEventListener('play', function () { setIcon(true); });
  audio.addEventListener('pause', function () { setIcon(false); });
  audio.addEventListener('ended', function () { setIcon(false); });

  audio.addEventListener('loadedmetadata', function () {
    if (timeTotal) timeTotal.textContent = fmt(audio.duration);
  });

  audio.addEventListener('timeupdate', function () {
    if (!audio.duration || !isFinite(audio.duration)) return;
    var pct = (audio.currentTime / audio.duration) * 100;
    if (progressFill) progressFill.style.width = pct + '%';
    if (progressTrack) progressTrack.setAttribute('aria-valuenow', Math.round(pct));
    if (timeCurrent) timeCurrent.textContent = fmt(audio.currentTime);
  });

  /* Click the progress track to seek */
  if (progressTrack) {
    progressTrack.addEventListener('click', function (e) {
      var rect = progressTrack.getBoundingClientRect();
      var pct = (e.clientX - rect.left) / rect.width;
      pct = Math.max(0, Math.min(1, pct));
      if (audio.duration && isFinite(audio.duration)) {
        audio.currentTime = pct * audio.duration;
      }
    });
  }

  /* Initial icon state */
  setIcon(false);
})();