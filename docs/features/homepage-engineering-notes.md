# Homepage engineering notes, AdSense verification and blog ad disclosure

TASK-334. Owner approved layout option B (lead story) in chat-20261223T043004-d810b0.

- Homepage section `#engineering` (after the journey, before About): one lead study with a large
  picture and five smaller illustrated summaries, six newest articles from blogs.lamplitlabs.com,
  plus an "All articles" link. Data: `lib/engineering-notes.ts`; pictures are local copies in
  `public/blog/`. Update the list by hand when new articles appear.
- `<meta name="google-adsense-account" content="ca-pub-2889277787752693">` in the root layout head
  (site verification only). The corporate site serves no ads and loads no ad script.
- `/privacy` says no ads run here, and describes the blog's possible AdSense cookies, prior-visit
  based ads, partners, consent and opt-outs, linking https://blogs.lamplitlabs.com/privacy/.

Rollback: revert the commit; nothing else depends on it.
