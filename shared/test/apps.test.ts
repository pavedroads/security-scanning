import assert from "node:assert/strict";
import { test } from "node:test";
import { calledNow, named, readHomes } from "../apps.ts";
import { signersOf } from "../signers.ts";
import { older } from "./older.ts";

const [middle, first] = older("product-api-payments"), [, ledger] = older("product-api-ledger");
const list = `# Every repository, and the one team that answers for it.
.github: platform
platform-cli: {team: platform, was: platform-old-word}
platform-deployments: platform      # only Pave writes here
security-scanning-results: {team: security, visibility: private}

product-api-payments: {team: checkout, was: ${middle}}   # for the day of the new name
product-web-loyalty: merchants
${ledger}: settlement
product-api-refunds:
  team: checkout
"product-job-old": {team: checkout, retired: 2027-03-01}
team-checkout: checkout
`;

test("the list of `company-org` says which repository an app has, and an image may lie under each name that this repository had", () => {
  const homes = readHomes(list);
  assert.deepEqual([...homes], [
    ["payments", { repository: "product-api-payments" }], ["loyalty", { repository: "product-web-loyalty" }], ["ledger", { repository: ledger }],
    ["refunds", { repository: "product-api-refunds" }], ["old", { repository: "product-job-old" }],
  ], "and whatever is no app is left out");
  assert.deepEqual(["payments", "loyalty", "ledger", "old"].map(app => signersOf(app, homes).map(one => one.under)), [
    ["product-api-payments", middle, first], ["product-web-loyalty", ...older("product-web-loyalty")], [ledger], ["product-job-old", ...older("product-job-old")],
  ]);
  assert.deepEqual([first, middle, "product-api-payments", "product-web-payments", ledger, "product-web-loyalty", "platform-cli", ".github", "team-checkout", "product-api-pave"].map(name => calledNow(homes, name, [name])),
    ["product-api-payments", "product-api-payments", "product-api-payments", "product-web-payments", ledger, "product-web-loyalty", "platform-cli", ".github", "team-checkout", "product-api-pave"]);
  assert.deepEqual([first, middle].map(name => calledNow(homes, name, [first, middle])), [first, "product-api-payments"], "of two that are there, the one with the newer name is the app's");
  assert.deepEqual([first, middle, "product-api-payments", "images/node-26", "pave", "product-api-pave"].map(named), ["payments", "payments", "payments", "images/node-26", "pave", "product-api-pave"]);
});

test("one line can be written in many ways, and all of them say the same", () => {
  const line = "product-api-vouchers: {team: checkout, was: product-api-coupons}", all = (one: string): string => `platform-cli: platform\n${one}\nproduct-api-ledger: settlement\n`, plain = [...readHomes(all(line))];
  assert.deepEqual(plain, [["vouchers", { repository: "product-api-vouchers" }], ["ledger", { repository: "product-api-ledger" }]]);
  for (const one of [
    `"product-api-vouchers": {team: checkout, was: product-api-coupons}`, "'product-api-vouchers': {team: checkout, \"was\": 'product-api-coupons'}", "product-api-vouchers : {team: checkout, was : product-api-coupons}", "product-api-vouchers:   {was: product-api-coupons, team: checkout}   # was: product-api-fees",
    "product-api-vouchers:   # was: product-api-fees\n  team: checkout\n\n# was: product-api-fees\n  was: product-api-coupons", "product-api-vouchers: {\n  team: checkout,\n  was: product-api-coupons\n}", "product-api-vouchers:\t{team: checkout, was: product-api-coupons}",
  ]) assert.deepEqual([...readHomes(all(one))], plain, one);
  const text = all(`# a new name since today\n${line}   # was: product-api-fees`);
  for (const [how, one] of Object.entries({ "line ends of Windows": text.replaceAll("\n", "\r\n"), "a mark in front": `\uFEFF${text}`, "dashes and dots around it": `---\n${text}...\n`, "each line two blanks in": text.replace(/^(?=.)/gm, "  ") })) assert.deepEqual([...readHomes(one)], plain, how);
});

test("a list of repositories that nobody can read stops the look", () => {
  assert.throws(() => readHomes(`${list}- product-api-ledger\n`), /names no repository/);
  for (const nothing of ["", "platform-cli: platform\n", "# product-api-payments: checkout\n"]) assert.throws(() => readHomes(nothing), /not one app/, "a lost list never looks like an empty one");
});

test("Two repositories for one app", () => {
  const plain = readHomes(list), why = (text: string, app: string): string | undefined => {
    const homes = readHomes(text), { unclear } = homes.get(app)!;
    for (const [other, home] of plain) if (other !== app) assert.deepEqual([homes.get(other), signersOf(other, homes)], [home, signersOf(other, plain)], "and every other app goes on");
    assert.throws(() => signersOf(app, homes), new RegExp(`${app} ${unclear}`), "nobody can say who has to sign");
    for (const { under: name } of signersOf(app, plain)) assert.equal(calledNow(homes, name, [name]), name, "and the book stays as it is");
    return unclear;
  };
  assert.equal(why(`${list}product-web-payments: merchants\n`, "payments"), "has two repositories");
  assert.equal(why(`${list}${first}: checkout\n`, "payments"), "has two repositories");
  assert.equal(why(`${list}product-web-payments: merchants\nproduct-job-payments: checkout\n`, "payments"), "has two repositories");
  // What a line says about the name before gives nobody anything: the images of `payments` never count for `loyalty`.
  for (const was of [first, "platform-cli", '""']) assert.deepEqual(signersOf("loyalty", readHomes(list.replace("product-web-loyalty: merchants", `product-web-loyalty: {team: merchants, was: ${was}}`))), signersOf("loyalty", plain));
});
