import type { ReactNode } from "react";

const TOKEN =
  /(?<comment>(?:^|(?<=\s))(?:\/\/|#)[^\n]*)|(?<string>"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(?<keyword>\b(?:const|await|async|import|from|type|interface|return|if|throw|new|print|curl|string|def)\b)|(?<number>\b\d+\b)/g;

const styles = {
  comment: "text-code-comment",
  string: "text-code-string",
  keyword: "text-code-keyword",
  number: "text-code-number",
} as const;

/** Small server-side highlighter for the fixed snippets on this site. */
export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of code.matchAll(TOKEN)) {
    const groups = match.groups ?? {};
    const kind = (Object.keys(styles) as (keyof typeof styles)[]).find((k) => groups[k] !== undefined);
    if (!kind) continue;
    if (match.index > last) out.push(code.slice(last, match.index));
    out.push(
      <span key={match.index} className={styles[kind]}>
        {match[0]}
      </span>,
    );
    last = match.index + match[0].length;
  }
  out.push(code.slice(last));
  return out;
}
