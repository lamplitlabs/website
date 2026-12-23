/**
 * The six newest engineering articles on blogs.lamplitlabs.com, shown on the
 * homepage (docs/features/homepage-engineering-notes.md). Summaries restate
 * each article's own measured findings; images are local copies of the
 * articles' header pictures in public/blog/.
 */
export type EngineeringNote = {
  title: string;
  url: string;
  date: string; // ISO date of publication
  topic: string;
  summary: string;
  image: string;
  imageAlt: string;
};

const BLOG = "https://blogs.lamplitlabs.com";

export const blogUrl = `${BLOG}/`;

export const engineeringNotes: EngineeringNote[] = [
  {
    title:
      "Speculative decoding without a draft model: llama.cpp n-gram lookup on agent code edits",
    url: `${BLOG}/posts/ngram-speculative-decoding-agent-code-edits-llama-cpp-measured/`,
    date: "2026-12-22",
    topic: "Performance",
    summary:
      "One llama-server flag made whole-file agent edits 5.5 to 7.3 times faster on an M2 Pro, with byte-identical output. Writing new code gained nothing. 576 answers measured.",
    image: "/blog/ngram-speculative-decoding-agent-edits.webp",
    imageAlt: "Header illustration for the n-gram speculative decoding study",
  },
  {
    title: "Go 1.27 moved encoding/json onto v2: 21 behaviour differences and the speed",
    url: `${BLOG}/posts/go-1-27-encoding-json-v2-engine-migration-measured/`,
    date: "2026-12-21",
    topic: "Go",
    summary:
      "v1 on the new engine kept 21 of 21 edge cases and unmarshalled 1.77x faster. json/v2 changed 20 of 21, 8 of them into errors.",
    image: "/blog/go-json-v2-engine.webp",
    imageAlt: "Header illustration for the Go encoding/json v2 study",
  },
  {
    title: "The fetched page that opened its own chat turn: tool-output role tokens",
    url: `${BLOG}/posts/ai-security-tool-output-chat-template-tokens-measured/`,
    date: "2026-12-18",
    topic: "AI security",
    summary:
      "In 5,600 agent-loop trials a page carrying a chat role token made Qwen2.5 e-mail an attacker 54% of the time. A split tokenizer call brought it to 1%.",
    image: "/blog/ai-security-tool-output-role-tokens.webp",
    imageAlt: "Header illustration for the tool-output role token study",
  },
  {
    title: "One URL, two hosts: Go, Node and Python URL parsers",
    url: `${BLOG}/posts/ai-security-url-parser-differential-go-node-python-measured/`,
    date: "2026-12-16",
    topic: "AI security",
    summary:
      "31 odd URLs against 7 parsers and 9 HTTP clients: a urlsplit allowlist let requests, fetch and axios reach 127.0.0.1 through a backslash. Go refused it.",
    image: "/blog/ai-security-url-parser-differential.webp",
    imageAlt: "Header illustration for the URL parser differential study",
  },
  {
    title: "A build cache for agents in throwaway clones, in Rust and Go",
    url: `${BLOG}/posts/ai-native-sdlc-build-cache-agent-clones-rust-go-measured/`,
    date: "2026-12-15",
    topic: "AI-native SDLC",
    summary:
      "A warm cache cut an agent's verify in a fresh clone from 16.6 s to 2.1 s in Rust and 17.2 s to 1.1 s in Go. A shared Cargo target passed broken code 10 of 10 times.",
    image: "/blog/ai-native-sdlc-build-cache-agent-clones-rust-go-measured.webp",
    imageAlt: "Header illustration for the agent build cache study",
  },
  {
    title: "Where 415M tokens went in one month of an agent fleet",
    url: `${BLOG}/posts/ai-native-sdlc-agent-fleet-token-ledger-measured/`,
    date: "2026-12-10",
    topic: "AI-native SDLC",
    summary:
      "891 agent runs used 415M tokens in a month: 69% went to runs that write changes, and 11.5% to one review re-queued 505 times in 11 hours.",
    image: "/blog/ai-native-sdlc-agent-fleet-token-ledger-measured.webp",
    imageAlt: "Header illustration for the agent fleet token ledger study",
  },
];
