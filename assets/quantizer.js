(() => {
  const panel = document.querySelector('.experiment');
  const bits = document.getElementById('bits');
  const signal = t => 0.66 * Math.sin(4.5 * Math.PI * t - 0.62) + 0.24 * Math.sin(11.2 * Math.PI * t);
  const x = t => (6 + t*688).toFixed(2);
  const y = f => (95 - f*85).toFixed(2);
  const samples = 32;
  const trace = Array.from({length: 501}, (_,i) => (i===0?'M':'L')+x(i/500)+' '+y(signal(i/500)));
  panel.querySelector('.analog').setAttribute('d', trace.join(' '));
  function draw() {
    const b = Number(bits.value);
    const n = 2**b;
    const steps = [];
    for(let i=0; i<samples; i++) {
      const cell = Math.min(n-1,Math.max(0, Math.floor((signal(i/samples)+1) * n/2)));
      const quantized = -1 + 2*(cell + .5)/n;
      steps.push((i===0 ? 'M6 ' : 'V') + y(quantized) + 'H' + x((i+1)/samples));
    }
    panel.querySelector('.digital').setAttribute('d', steps.join(' '));
    document.getElementById('resolution').textContent = b+(b===1?' bit':' bits')+' · '+n+' levels';
  }
  bits.addEventListener('input',draw);
  draw();
  panel.hidden = false;
})();
