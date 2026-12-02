import { calculateTariffs } from './calculations.mjs';
const $ = id => document.getElementById(id);
const form = $('assumptions');
const keys = ['value', 'originalRate', 'correctedRate', 'volume'];
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let previous = { original: 15000, corrected: 5000, savings: 10000, annual: 120000 };
let frame, announcement;

function renderMetrics(data) {
  for (const [id, key] of Object.entries({ 'original-duty': 'original', 'corrected-duty': 'corrected', savings: 'savings', annual: 'annual', 'original-bar-value': 'original', 'corrected-bar-value': 'corrected' })) {
    $(id).textContent = money.format(data[key]);
  }
  previous = data;
}
function animateMetrics(target) {
  cancelAnimationFrame(frame);
  const from = { ...previous }, start = performance.now();
  if (reducedMotion.matches) return renderMetrics(target);
  function tick(now) {
    const t = Math.min((now - start) / 550, 1), eased = 1 - (1 - t) ** 3;
    const values = {};
    for (const key of ['original', 'corrected', 'savings', 'annual']) values[key] = from[key] + (target[key] - from[key]) * eased;
    renderMetrics(values);
    if (t < 1) frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}
function update() {
  const inputs = {};
  let valid = true;
  for (const key of keys) {
    const input = $(key), ok = input.value.trim() !== '' && input.checkValidity();
    input.setAttribute('aria-invalid', String(!ok));
    valid &&= ok;
    inputs[key] = input.valueAsNumber;
  }
  if (!valid) {
    $('input-error').textContent = 'Enter valid nonnegative values. Rates can range from 0 to 1,000%; monthly volume must be a whole number. The comparison retains the last valid scenario.';
    $('input-error').hidden = false;
    return;
  }
  let result;
  try { result = calculateTariffs(inputs); } catch (error) {
    $('input-error').textContent = error.message; $('input-error').hidden = false; return;
  }
  $('input-error').hidden = true;
  document.body.classList.toggle('negative', result.savings < 0);
  $('shipment-value').textContent = money.format(inputs.value);
  $('original-rate-label').textContent = `${number.format(inputs.originalRate)}%`;
  $('corrected-rate-label').textContent = `${number.format(inputs.correctedRate)}%`;
  const max = Math.max(result.original, result.corrected, 1);
  $('original-bar').style.width = `${result.original / max * 100}%`;
  $('corrected-bar').style.width = `${result.corrected / max * 100}%`;
  $('savings-label').textContent = result.savings < 0 ? 'Additional duties per shipment (negative savings)' : 'Potential tariff savings per shipment';
  $('reduction').textContent = result.reduction === null ? 'Reduction not applicable: original duties are $0' : `${Math.abs(result.reduction).toFixed(1)}% ${result.reduction < 0 ? 'increase' : 'reduction'} in import duties`;
  $('annual-context').textContent = `${number.format(inputs.volume)} shipment${inputs.volume === 1 ? '' : 's'}/month · ${number.format(inputs.volume * 12)} shipments/year`;
  animateMetrics(result);
  clearTimeout(announcement);
  announcement = setTimeout(() => { $('calculation-status').textContent = `Original duties ${money.format(result.original)}. Corrected duties ${money.format(result.corrected)}. Potential savings ${money.format(result.savings)} per shipment and ${money.format(result.annual)} annually.`; }, 650);
}
form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('input', update);
$('reset').addEventListener('click', () => {
  for (const key of keys) $(key).value = $(key).defaultValue;
  update();
});
function present(enabled) {
  document.body.classList.toggle('presenting', enabled);
  $('presentation').setAttribute('aria-pressed', String(enabled));
  $('exit-presentation').hidden = !enabled;
  (enabled ? $('exit-presentation') : $('presentation')).focus({ preventScroll: true });
}
$('presentation').addEventListener('click', () => present(true));
$('exit-presentation').addEventListener('click', () => present(false));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && document.body.classList.contains('presenting')) present(false); });
update();
