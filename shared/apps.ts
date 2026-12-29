// An app has one name for good, such as payments. Its repository at GitHub is called product-api-payments, and company-org/repositories.yaml is the only list that ties the two together.
// GitHub keeps the images of an app under the name of its repository. No other name ever counts.
import { appOf } from "@pavedroads/company-specs/words";

/** `unclear`: why nobody can say which repository it is. */
export type Home = { repository: string; unclear?: string };
/** App by app. */
export type Homes = Map<string, Home>;

/** An app by its own name, also when somebody says the name of its repository. Every other name stays as it is. */
export const named = (name: string): string => appOf(name) ?? name;

/** Reads company-org/repositories.yaml without a YAML library, like our other lists: a line that nobody can read stops the look, and one that is unclear stops only its own app. So it knows the ways in which people write a line, and not only the usual one. Whatever is no app is left out. */
export function readHomes(text: string): Homes {
  const homes: Homes = new Map(), lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).map(line => line.replace(/(^|\s)#.*$/, "").trimEnd()).filter(line => !["", "---", "..."].includes(line));
  const edge = Math.min(...lines.map(line => line.search(/\S/)));
  // Each name stands at the edge. What `company-org` says about it stands behind it, or below it with some spaces in front, up to a bracket that closes.
  for (const one of lines.map(line => line.slice(edge)).join("\n").split(/\n(?![ }])/).filter(Boolean)) {
    const [, repository] = one.match(/^["']?([\w.-]+)["']?\s*:(?:\s[^]*)?$/) ?? [];
    if (!repository) throw new Error("repositories.yaml: a line that names no repository");
    const app = appOf(repository);
    // The name of an app alone is no repository of ours. Beside the right one it still counts as a second one.
    if (app) homes.set(app, homes.has(app) ? { repository, unclear: "has two repositories" } : repository === app ? { repository, unclear: "has no repository, because its name alone is none" } : { repository });
  }
  if (homes.size === 0) throw new Error("repositories.yaml: not one app");
  return homes;
}
