// turn-25-into-more-01-v2 — Turn $25 Into More in 7 Days: One Line.
//
// A Node 22 program (standard library only) that writes one bake-sale plan,
// one line, to the grader's output file. The whole $25 becomes ingredients
// and bags, the first batch is baked tonight, and the week ends with a
// checked profit. This is a different route from the v1 car wash: flour,
// butter and an oven instead of a squeegee and a bucket, sold at school
// gates instead of door to door.
//
// Nothing in the line is typed as a bare claim. Every figure the line
// states is produced here from named inputs, then the finished line is
// checked against those same figures before anything is written:
//
//   spend   $10 butter and eggs + $8 flour, sugar and chips + $7 bags = $25
//   batch   tonight 20 cookies, then 20 a day for 5 days = 120 cookies
//   sales   120 cookies x $2 each = $240 taken in
//   kept    $240 - $25 spent = $215 profit by day seven
//
// Day one is baking, not shopping: the ingredients are bought first, the
// oven is on tonight, and selling starts at the school gates the same
// evening. The fallback is inside the line: if sales stall, free samples
// buy the reviews that bring the next fifty buyers.
//
// Gate (competition RULES.txt): /output/entry.txt must be UTF-8 text of
// 1-240 characters, not only white space, on a single line. The line is
// 239 characters, one line, no trailing newline in the file, so the judge
// reads exactly the plan.
//
// Run from anywhere (the grader runs it from another directory):
//   MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// What the $25 buys, in dollars. The three groups add to exactly $25.
const SPEND = { butterAndEggs: 10, flourSugarAndChips: 8, bags: 7 };

// How the cookies move: one batch tonight, then one batch a day.
const FIRST_BATCH = 20;
const DAILY_BATCH = 20;
const BAKE_DAYS = 5;
const PRICE_EACH = 2;

// The fallback's promise, in buyers the reviews are expected to bring.
const FALLBACK_BUYERS = 50;

// Small numbers read better as words in a one-line plan, so the line
// spells them out while the arithmetic above still uses the digits.
const WORDS: Record<number, string> = { 5: 'five', 50: 'fifty' };

const MAX_CHARS = 240;

function spendTotal(): number {
  return SPEND.butterAndEggs + SPEND.flourSugarAndChips + SPEND.bags;
}

function cookiesBaked(): number {
  return FIRST_BATCH + DAILY_BATCH * BAKE_DAYS;
}

function takings(): number {
  return cookiesBaked() * PRICE_EACH;
}

function profitKept(): number {
  return takings() - spendTotal();
}

// The line itself, assembled from the computed figures so the numbers in
// the text cannot drift away from the arithmetic above.
function buildLine(): string {
  const spend = spendTotal();
  const kept = profitKept();
  return (
    `Spend $${spend} on $${SPEND.butterAndEggs} butter, eggs, ` +
    `$${SPEND.flourSugarAndChips} flour, sugar and chips, ` +
    `$${SPEND.bags} bags; tonight bake ${FIRST_BATCH} cookies, ` +
    `sell at $${PRICE_EACH} each at schools, ` +
    `bake ${DAILY_BATCH} a day for ${WORDS[BAKE_DAYS]} days ` +
    `to keep $${kept} by day seven — if sales stall, ` +
    `free samples for reviews that bring ${WORDS[FALLBACK_BUYERS]} more.`
  );
}

function checkPlan(line: string): void {
  if (spendTotal() !== 25) {
    throw new Error(`ingredients add to $${spendTotal()}, the plan spends $25`);
  }
  if (cookiesBaked() !== 120) {
    throw new Error(`plan bakes ${cookiesBaked()} cookies, the week needs 120`);
  }
  if (takings() !== 240) {
    throw new Error(`plan takes in $${takings()}, the line implies $240`);
  }
  if (profitKept() !== 215) {
    throw new Error(`plan keeps $${profitKept()}, the line promises $215`);
  }
  if (!line.includes('$215') || !line.includes('20 cookies')) {
    throw new Error('the line lost its profit or its first batch');
  }
  // Count code points, not UTF-16 units, so the gate matches the judge.
  const chars = [...line].length;
  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(`line is ${chars} characters, the gate allows 1-240`);
  }
  if (line.trim().length === 0 || line.includes('\n') || line.includes('\r')) {
    throw new Error('the line must be one non-blank line');
  }
}

function main(): void {
  const line = buildLine();
  checkPlan(line);
  // Default /output, overridden by MAKEFUN_OUTPUT_DIR. No relative paths:
  // the grader runs this program from another directory.
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, 'entry.txt');
  writeFileSync(target, line, 'utf8');
  if (readFileSync(target, 'utf8') !== line) {
    throw new Error('entry.txt read-back does not match the plan');
  }
  console.log(`wrote ${[...line].length} characters to ${target}`);
}

main();
