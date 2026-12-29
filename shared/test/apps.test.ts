import assert from "node:assert/strict";
import { test } from "node:test";
import { named, readHomes } from "../apps.ts";
import { signerOf } from "../signers.ts";

const list = `# Every repository, and the one team that answers for it.
.github: platform
platform-cli: {team: platform, was: platform-old-word}
platform-deployments: platform      # only Pave writes here
security-scanning-results: {team: security, visibility: private}

product-api-payments: {team: checkout}   # it takes the money
product-web-loyalty: merchants
product-api-ledger: settlement
product-api-refunds:
  team: checkout
"product-job-old": {team: checkout, retired: 2027-03-01}
team-checkout: checkout
`;

test("the list of `company-org` says which repository an app has, and its images lie under the name of this one", () => {
  const homes = readHomes(list);
  assert.deepEqual([...homes], [
    ["payments", { repository: "product-api-payments" }], ["loyalty", { repository: "product-web-loyalty" }], ["ledger", { repository: "product-api-ledger" }],
    ["refunds", { repository: "product-api-refunds" }], ["old", { repository: "product-job-old" }],
  ], "and whatever is no app is left out");
  assert.deepEqual(["payments", "loyalty", "ledger", "old"].map(app => signerOf(app, homes)?.under), ["product-api-payments", "product-web-loyalty", "product-api-ledger", "product-job-old"]);
  assert.deepEqual(["payments", "product-api-payments", "images/node-26", "pave", "product-api-pave"].map(named), ["payments", "payments", "images/node-26", "pave", "product-api-pave"]);
});

test("one line can be written in many ways, and all of them say the same", () => {
  const line = "product-api-vouchers: {team: checkout, retired: 2027-03-01}", all = (one: string): string => `platform-cli: platform\n${one}\nproduct-api-ledger: settlement\n`, plain = [...readHomes(all(line))];
  assert.deepEqual(plain, [["vouchers", { repository: "product-api-vouchers" }], ["ledger", { repository: "product-api-ledger" }]]);
  for (const one of [
    `"product-api-vouchers": {team: checkout, retired: 2027-03-01}`, "'product-api-vouchers': {team: checkout, \"retired\": '2027-03-01'}", "product-api-vouchers : {team: checkout, retired : 2027-03-01}", "product-api-vouchers:   {retired: 2027-03-01, team: checkout}   # product-api-fees: checkout",
    "product-api-vouchers:   # product-api-fees: checkout\n  team: checkout\n\n# product-api-fees: checkout\n  retired: 2027-03-01", "product-api-vouchers: {\n  team: checkout,\n  retired: 2027-03-01\n}", "product-api-vouchers:\t{team: checkout, retired: 2027-03-01}",
  ]) assert.deepEqual([...readHomes(all(one))], plain, one);
  const text = all(`# product-api-fees: checkout\n${line}   # until March`);
  for (const [how, one] of Object.entries({ "line ends of Windows": text.replaceAll("\n", "\r\n"), "a mark in front": `\uFEFF${text}`, "dashes and dots around it": `---\n${text}...\n`, "each line two blanks in": text.replace(/^(?=.)/gm, "  ") })) assert.deepEqual([...readHomes(one)], plain, how);
});

test("a list of repositories that nobody can read stops the look", () => {
  assert.throws(() => readHomes(`${list}- product-api-ledger\n`), /names no repository/);
  for (const nothing of ["", "platform-cli: platform\n", "# product-api-payments: checkout\n"]) assert.throws(() => readHomes(nothing), /not one app/, "a lost list never looks like an empty one");
});

test("Two repositories for one app", () => {
  const plain = readHomes(list), why = (text: string, app: string): string | undefined => {
    const homes = readHomes(text), { unclear } = homes.get(app)!;
    for (const [other, home] of plain) if (other !== app) assert.deepEqual([homes.get(other), signerOf(other, homes)], [home, signerOf(other, plain)], "and every other app goes on");
    assert.throws(() => signerOf(app, homes), new RegExp(`${app} ${unclear}`), "nobody can say who has to sign");
    return unclear;
  };
  assert.equal(why(`${list}product-web-payments: merchants\n`, "payments"), "has two repositories");
  assert.equal(why(`${list}payments: checkout\n`, "payments"), "has two repositories");
  assert.equal(why(`${list}product-web-payments: merchants\nproduct-job-payments: checkout\n`, "payments"), "has two repositories");
  assert.equal(why(list.replace("product-api-ledger: settlement", "ledger: settlement"), "ledger"), "has no repository, because its name alone is none");
  // What a line says about a name from before gives nobody anything: the images of `payments` never count for `loyalty`.
  for (const was of ["product-api-payments", "platform-cli", '""']) assert.deepEqual(readHomes(list.replace("product-web-loyalty: merchants", `product-web-loyalty: {team: merchants, was: ${was}}`)), plain);
});
