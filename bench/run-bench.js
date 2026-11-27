/* CartReason-40 bench runner (Node).
   Runs the same engine the page uses, over the 40 tagged sample carts,
   and prints the numbers exactly as they come out.
   Usage: node bench/run-bench.js
   Writes bench/results.json with the same numbers. */

var fs = require("fs");
var path = require("path");
var engine = require("../engine.js");
var data = require("../data.js");
var bench = require("../carts40.js");

var result = engine.runBench(bench.CARTS40, data.STORE);

console.log("CartReason-40 — sample-data bench run");
console.log("Carts:            " + result.total);
console.log("Reason correct:   " + result.reasonCorrect + "/" + result.total);
console.log("Drafts written:   " + result.drafted);
console.log("Draft truth pass: " + result.truthOk + "/" + result.drafted);
console.log("");
console.log("Per reason (correct/total):");
Object.keys(result.perReason).forEach(function (r) {
  var p = result.perReason[r];
  console.log("  " + r + ": " + p.correct + "/" + p.total);
});
var misses = result.rows.filter(function (r) { return !r.reasonOk || r.truthOk === false; });
if (misses.length) {
  console.log("");
  console.log("Misses / truth failures:");
  misses.forEach(function (r) {
    console.log("  " + r.id + ": tagged " + r.tagged + ", engine said " + r.got +
      (r.truthOk === false ? ", draft truth FAILED (bad figures: " + r.badFigures.join(", ") + ")" : ""));
  });
}
console.log("");
console.log("Note: sample data only. These are not real-world recovery rates.");

var out = {
  bench: "CartReason-40",
  ranAt: new Date().toISOString(),
  dataKind: "sample data — fictional demo store, no real buyers",
  total: result.total,
  reasonCorrect: result.reasonCorrect,
  drafted: result.drafted,
  truthOk: result.truthOk,
  perReason: result.perReason,
  rows: result.rows
};
fs.writeFileSync(path.join(__dirname, "results.json"), JSON.stringify(out, null, 2) + "\n");
console.log("Wrote bench/results.json");
