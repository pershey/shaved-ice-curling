// Big words across the middle of the rink, gone again in two seconds.
export function buildBanner(box) {
  let until = 0;
  return {
    show(big, small = '', seconds = 2) {
      box.innerHTML = '<h1></h1><br><p></p>';
      box.firstChild.textContent = big;
      box.firstChild.className = big.length > 13 ? 'long' : '';
      box.lastChild.textContent = small;
      box.classList.add('up');
      until = performance.now() + seconds * 1000;
    },
    hide() { until = 0; box.classList.remove('up'); },
    step() { if (until && performance.now() > until) this.hide(); },
  };
}
