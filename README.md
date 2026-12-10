# Empty fetcher revalidation repro (react-router 8.5.4)

1. `npm install && npm run dev`, then open the printed URL (or open this repo on StackBlitz).
2. Click "Send reply + record pick" and wait a second.
3. Expected: "Replies (from loader)" goes up to 1. Actual: it stays at 0, although the action stored the reply. The pick fetcher's revalidation loads nothing (`defaultShouldRevalidate: false`) and still aborts the reply fetcher's pending reload.
4. The second button shows the same with a pick action that returns a 400.
