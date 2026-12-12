# Amer Karim · Hydraulic Press and Pascal's Principle

The force you gain, the distance you pay, the work that stays the same, and the strokes it takes to lift a load. In Arabic, for the Thanawiya fluids chapter.

**Live:** https://amerkarimhm.github.io/Amer-Karim-Hydraulic-Press-and-Pascal/

## What it does

One set of pistons drives all four cards, so the same machine has to stay consistent across them.

1. **Pressure and force.** `p = F₁/A₁` is the same everywhere in the liquid, so the large piston gets `F₂ = p·A₂`. A hundred newtons on 5 cm² gives 200 kPa and 10,000 N out, a hundredfold gain.
2. **Distance and work.** The gain is paid for: `d₂ = d₁·A₁/A₂`. Twenty centimetres in gives 0.2 cm out, and both sides of the machine do 20 J. The two work figures are printed next to each other so the equality can be seen rather than asserted.
3. **Efficiency.** With friction the force out falls and the missing work appears as heat. At 80 percent, 8,000 N and 4 J lost from 20 J in.
4. **Lifting a load.** How many strokes of the small piston raise a load by a height, the rise per stroke, and the force the small piston has to be pushed with. Nine thousand newtons lifted 10 cm takes 50 strokes at 80 percent efficiency.

A zero or negative area or distance, a load of zero, and an efficiency outside 0 to 100 percent are refused in Arabic.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Hydraulic.press(100, 5, 500)                    // 200 kPa, 10000 N, gain 100
Hydraulic.travel(20, 5, 500, 100, 10000)        // 0.2 cm, 20 J in, 20 J out
Hydraulic.withEfficiency(100, 5, 500, 20, 80)   // 8000 N, 4 J lost
Hydraulic.strokes(9000, 10, 20, 5, 500, 80)     // 50 strokes, 112.5 N needed
```

## Tests

```bash
npm test
```

Twelve tests with the built-in `node:test` runner: the pressure and the force out, the force growing with the area ratio while the pressure does not, the distance paid back, the work being equal on both sides, the 80 percent case and the loss, full efficiency losing nothing, the fifty strokes and the force needed, a bigger load needing more force, a height that is not a whole number of strokes rounding up, eight refusals with their Arabic messages, the library in a bare `vm` context, and the page loading that same library without converting units itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
