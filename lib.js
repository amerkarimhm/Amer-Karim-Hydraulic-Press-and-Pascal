/*
 * Pascal's principle and the hydraulic press: the force you gain, the distance you pay,
 * the work that stays the same, and the strokes it takes to lift a load.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Hydraulic = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function fail(message) { throw new Error(message); }

  function positive(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) fail(message);
    return v;
  }

  function nonNegative(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v < 0) fail(message);
    return v;
  }

  function efficiency(value) {
    var e = Number(value);
    if (!isFinite(e) || e <= 0 || e > 100) fail('الكفاءة لازم تكون بين صفر و100 بالمائة');
    return e / 100;
  }

  /* The same pressure everywhere: p = F1/A1 = F2/A2, so the force grows with the area ratio. */
  function press(forceIn, areaInCm2, areaOutCm2) {
    var f1 = positive(forceIn, 'القوة على المكبس الصغير لازم تكون أكبر من صفر');
    var a1 = positive(areaInCm2, 'مساحة المكبس الصغير لازم تكون أكبر من صفر');
    var a2 = positive(areaOutCm2, 'مساحة المكبس الكبير لازم تكون أكبر من صفر');
    var p = f1 / (a1 * 1e-4);
    return {
      pressurePa: p,
      pressureKpa: p / 1000,
      forceOut: p * a2 * 1e-4,
      advantage: a2 / a1
    };
  }

  /* What the press costs: the small piston travels further by exactly the area ratio. */
  function travel(distanceInCm, areaInCm2, areaOutCm2, forceIn, forceOut) {
    var d1 = positive(distanceInCm, 'مسافة المكبس الصغير لازم تكون أكبر من صفر');
    var a1 = positive(areaInCm2, 'مساحة المكبس الصغير لازم تكون أكبر من صفر');
    var a2 = positive(areaOutCm2, 'مساحة المكبس الكبير لازم تكون أكبر من صفر');
    var f1 = nonNegative(forceIn, 'القوة مش ممكن تكون سالبة');
    var f2 = nonNegative(forceOut, 'القوة الناتجة مش ممكن تكون سالبة');
    var d2 = d1 * a1 / a2;
    return {
      distanceOutCm: d2,
      workInJ: f1 * d1 / 100,
      workOutJ: f2 * d2 / 100,
      volumeMovedCm3: d1 * a1
    };
  }

  /* With friction the force out is smaller, and the missing work shows up as heat. */
  function withEfficiency(forceIn, areaInCm2, areaOutCm2, distanceInCm, efficiencyPercent) {
    var base = press(forceIn, areaInCm2, areaOutCm2);
    var e = efficiency(efficiencyPercent);
    var t = travel(distanceInCm, areaInCm2, areaOutCm2, Number(forceIn), base.forceOut);
    var forceOut = base.forceOut * e;
    var workOut = forceOut * t.distanceOutCm / 100;
    return {
      efficiency: e,
      forceOut: forceOut,
      workInJ: t.workInJ,
      workOutJ: workOut,
      lostJ: t.workInJ - workOut
    };
  }

  /* How many strokes of the small piston raise the load by a given height. */
  function strokes(loadN, liftHeightCm, distanceInCm, areaInCm2, areaOutCm2, efficiencyPercent) {
    var load = positive(loadN, 'الحمل لازم يكون أكبر من صفر');
    var h = positive(liftHeightCm, 'الارتفاع المطلوب لازم يكون أكبر من صفر');
    var d1 = positive(distanceInCm, 'مسافة المكبس الصغير لازم تكون أكبر من صفر');
    var a1 = positive(areaInCm2, 'مساحة المكبس الصغير لازم تكون أكبر من صفر');
    var a2 = positive(areaOutCm2, 'مساحة المكبس الكبير لازم تكون أكبر من صفر');
    var e = efficiency(efficiencyPercent);
    var risePerStroke = d1 * a1 / a2;
    var count = Math.ceil(h / risePerStroke);
    var forceNeeded = load / (a2 / a1) / e;
    return {
      risePerStrokeCm: risePerStroke,
      strokes: count,
      forceNeededN: forceNeeded,
      workDoneJ: load * h / 100
    };
  }

  return { press: press, travel: travel, withEfficiency: withEfficiency, strokes: strokes };
});
