import { springLinear } from "./gen-spring.mjs";

const pop = springLinear(0.42, 0.28);
const shift = springLinear(0.4, 0.1);
console.log("POP", pop.duration.toFixed(3), "peak", pop.peak);
console.log(pop.easing);
console.log("SHIFT", shift.duration.toFixed(3), "peak", shift.peak);
console.log(shift.easing);
