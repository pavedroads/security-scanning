/** What the repository of an app was called before: the name in the middle, and its first one. These names go when nothing in production was signed under them any more. */
export const older = (repository: string): [string, string] => [repository.replace(/^product-/, "app-"), repository.replace(/^product-[a-z]+-/, "")];
