/*
 * Solar System AR Tour: logic for the three AR scenes.
 * Built with A-Frame 1.5 and MindAR 1.2.5 (image tracking).
 */

// Scale a glTF model so its largest side equals `size` (in marker widths) and centre it.
// With ground: true the model stands on y = 0 instead of being centred.
AFRAME.registerComponent('fit-size', {
  schema: { size: { default: 0.5 }, ground: { default: false } },
  init: function () {
    var data = this.data;
    this.el.addEventListener('model-loaded', function (e) {
      var obj = e.detail.model;
      var parent = obj.parent;
      var tmp = new THREE.Object3D();
      tmp.add(obj);
      obj.position.set(0, 0, 0);
      obj.scale.set(1, 1, 1);
      tmp.updateMatrixWorld(true);
      var box = new THREE.Box3().setFromObject(obj);
      var size = new THREE.Vector3(), centre = new THREE.Vector3();
      box.getSize(size); box.getCenter(centre);
      var k = data.size / Math.max(size.x, size.y, size.z);
      obj.scale.setScalar(k);
      obj.position.set(-centre.x * k, data.ground ? -box.min.y * k : -centre.y * k, -centre.z * k);
      parent.add(obj);
    });
  }
});

var STOPS = [
  {
    name: 'The Sun', stop: 'Stop 1 of 3',
    tip: 'Tap the Sun for a solar flare.',
    facts: [
      'The Sun is about 4.6 billion years old.',
      'Its surface is about 5 500 °C hot.',
      'It is 109 times wider than the Earth.',
      'Light from the Sun reaches us in about 8 minutes.'
    ]
  },
  {
    name: 'The Earth', stop: 'Stop 2 of 3',
    tip: 'Tap the Earth to hide or show the clouds. Tap the Moon for a Moon fact.',
    facts: [
      'The Earth is about 150 million km from the Sun.',
      '71 % of its surface is covered by water.',
      'One day on Earth lasts 24 hours.',
      'The axis of the Earth is tilted by 23.4°.'
    ]
  },
  {
    name: 'Mars', stop: 'Stop 3 of 3',
    tip: 'Tap the Perseverance rover to make it drive.',
    facts: [
      'A year on Mars lasts 687 Earth days.',
      'The average temperature is about −63 °C.',
      'Mars has two small moons: Phobos and Deimos.',
      'Perseverance has explored Jezero crater since 2021.'
    ]
  }
];
var MOON_FACT = 'The Moon goes around the Earth in about 27 days.';

document.addEventListener('DOMContentLoaded', function () {
  var $ = function (id) { return document.getElementById(id); };
  var sceneEl = $('scene');
  var factIndex = [0, 0, 0];
  var visited = [false, false, false];
  var current = -1;
  var audios = [$('aud-0'), $('aud-1'), $('aud-2')];

  function factPlane(i) { return document.querySelector('.fact-plane[data-stop="' + i + '"] .fact-text'); }

  function showFact(i, text) {
    var t = text || STOPS[i].facts[factIndex[i]];
    factPlane(i).setAttribute('value', t);
    if (current === i) $('panel-fact').textContent = t;
  }
  function nextFact(i) {
    factIndex[i] = (factIndex[i] + 1) % STOPS[i].facts.length;
    showFact(i);
  }
  STOPS.forEach(function (s, i) { showFact(i); });

  function stopAudio() {
    audios.forEach(function (a) { a.pause(); });
    $('btn-audio').textContent = '▶ Narration';
  }
  function playAudio(i) {
    stopAudio();
    audios[i].currentTime = 0;
    audios[i].play().then(function () { $('btn-audio').textContent = '❚❚ Pause'; }).catch(function () {});
  }
  audios.forEach(function (a) { a.addEventListener('ended', function () { $('btn-audio').textContent = '▶ Narration'; }); });

  function toast(msg, ms) {
    var t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.hidden = true; }, ms || 3000);
  }

  // ---- marker found / lost ----
  [0, 1, 2].forEach(function (i) {
    var target = $('t' + i);
    target.addEventListener('targetFound', function () {
      current = i;
      $('scan').hidden = true;
      $('panel').hidden = false;
      $('panel-stop').textContent = STOPS[i].stop;
      $('panel-title').textContent = STOPS[i].name;
      $('panel-tip').textContent = STOPS[i].tip;
      showFact(i);
      var first = !visited[i];
      visited[i] = true;
      document.querySelector('.stop[data-i="' + i + '"]').classList.add('done');
      if (first) playAudio(i);
      if (first && visited.every(Boolean)) setTimeout(function () { toast('🎉 Tour complete! You visited all three stops.', 4500); }, 600);
    });
    target.addEventListener('targetLost', function () {
      if (current !== i) return;
      current = -1;
      stopAudio();
      $('panel').hidden = true;
      $('scan').hidden = false;
    });
  });

  // ---- buttons in the HUD ----
  $('btn-audio').addEventListener('click', function () {
    if (current < 0) return;
    var a = audios[current];
    if (!a.paused) stopAudio(); else playAudio(current);
  });
  $('btn-fact').addEventListener('click', function () { if (current >= 0) nextFact(current); });

  // ---- taps on 3D objects ----
  document.querySelectorAll('.fact-plane').forEach(function (p) {
    p.addEventListener('click', function () { nextFact(+p.dataset.stop); });
  });
  $('earth').addEventListener('click', function () {
    var c = $('clouds');
    var on = c.getAttribute('visible');
    c.setAttribute('visible', !on);
    toast(on ? 'Clouds hidden' : 'Clouds shown', 1500);
  });
  $('moon').addEventListener('click', function () { showFact(1, MOON_FACT); toast('🌕 ' + MOON_FACT, 2500); });
  $('rover-hit').addEventListener('click', function () {
    $('rover-drive').emit('drive');
    toast('🚙 Perseverance is driving!', 2000);
  });
  $('sun').addEventListener('click', function () { toast('☀️ Solar flare!', 1500); });

  // ---- start ----
  $('btn-start').addEventListener('click', function () {
    // unlock audio on iOS/Android with the user's tap
    audios.forEach(function (a) { a.muted = true; a.play().then(function () { a.pause(); a.currentTime = 0; a.muted = false; }).catch(function () { a.muted = false; }); });
    $('start').hidden = true;
    $('hud').hidden = false;
    var start = function () { sceneEl.systems['mindar-image-system'].start(); };
    if (sceneEl.hasLoaded) start(); else sceneEl.addEventListener('loaded', start);
  });
  sceneEl.addEventListener('arError', function () {
    toast('Camera could not start. Allow camera access and use HTTPS.', 6000);
  });
});
