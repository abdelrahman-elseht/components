// Samples a damped spring (same settings as the original motion springs) and
// returns a CSS linear() easing. Browsers run linear() on the compositor when
// it drives opacity/transform, so no JavaScript runs per frame.
//
// visualDuration (s) and bounce map to:
//   omega = 2*PI / visualDuration,  zeta = 1 - bounce  (underdamped, bounce > 0)
// The curve is sampled over visualDuration, the time motion uses as "visually done".
export function springLinear(visualDuration, bounce, samples = 24) {
  const omega = (2 * Math.PI) / visualDuration;
  const zeta = 1 - bounce;
  const omegaD = omega * Math.sqrt(1 - zeta * zeta);
  const at = (t) => {
    const env = Math.exp(-zeta * omega * t);
    return 1 - env * (Math.cos(omegaD * t) + ((zeta * omega) / omegaD) * Math.sin(omegaD * t));
  };
  const stops = [];
  let peak = 0;
  for (let i = 0; i <= samples; i++) {
    const v = i === samples ? 1 : at((visualDuration * i) / samples);
    peak = Math.max(peak, v);
    const pct = Math.round((i / samples) * 1000) / 10;
    stops.push(`${Math.round(v * 1000) / 1000} ${pct}%`);
  }
  return { duration: visualDuration, easing: `linear(${stops.join(", ")})`, peak: Math.round(peak * 1000) / 1000 };
}
