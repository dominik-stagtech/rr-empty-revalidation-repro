import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  data,
  RouterProvider,
  useFetcher,
  useLoaderData,
} from "react-router";

// In-memory "server" state, reset on page reload
let replies = 0;
let loaderRuns = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function loader() {
  await sleep(500);
  loaderRuns++;
  return { replies, loaderRuns };
}

async function action({ request }) {
  let intent = (await request.formData()).get("intent");
  if (intent === "reply") {
    await sleep(300);
    replies++;
    return { stored: replies };
  }
  await sleep(400);
  if (intent === "pick-invalid") {
    return data({ error: "invalid pick" }, { status: 400 });
  }
  return { picked: true };
}

function Page() {
  let { replies, loaderRuns } = useLoaderData();
  let reply = useFetcher({ key: "reply" });
  let pick = useFetcher({ key: "pick" });

  // Reply action takes 300 ms and its reload 500 ms; the pick action takes
  // 400 ms, so it lands after the reply action but before the reply reload.
  function send(pickIntent, pickOptions) {
    reply.submit({ intent: "reply" }, { method: "post" });
    pick.submit({ intent: pickIntent }, { method: "post", ...pickOptions });
  }

  return (
    <main style={{ fontFamily: "system-ui", padding: 16, maxWidth: 560 }}>
      <h1>Empty fetcher revalidation</h1>
      <p style={{ fontSize: 32, margin: "16px 0" }}>
        Replies (from loader): <strong data-testid="count">{replies}</strong>
      </p>
      <p>
        Replies stored by the action:{" "}
        <strong>{reply.data?.stored ?? "-"}</strong>
        <br />
        Loader runs: {loaderRuns} · reply fetcher: {reply.state} · pick
        fetcher: {pick.state}
      </p>
      <p>
        <button onClick={() => send("pick", { defaultShouldRevalidate: false })}>
          Send reply + record pick (defaultShouldRevalidate: false)
        </button>
      </p>
      <p>
        <button onClick={() => send("pick-invalid")}>
          Send reply + record invalid pick (400)
        </button>
      </p>
      <p>
        Expected: the loader count goes up by one after each click. Actual on
        react-router 8.5.4: it stays, because the pick submission lands with
        nothing to reload and aborts the reply's reload.
      </p>
    </main>
  );
}

let router = createBrowserRouter([
  {
    path: "/",
    loader,
    action,
    Component: Page,
    HydrateFallback: () => <p>Loading…</p>,
  },
]);

createRoot(document.getElementById("root")).render(
  <RouterProvider router={router} />,
);
