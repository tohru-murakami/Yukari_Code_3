// [Yukari] Run one search off the UI thread. Heuristics yield to process stop messages; exact search is synchronous.
let cancelled = false;
let running = false;
type WorkerCommand = {type: "stop"} | {type: "search"; search: Search};
self.addEventListener("message", async (event: MessageEvent<WorkerCommand>) => {
  const command = event.data;
  if (command.type === "stop") { cancelled = true; return; }
  if (running) return;
  running = true;
  cancelled = false;
  const search = command.search, start = performance.now();
  try {
    // [Yukari] Relay threshold history with the candidates so the UI can distinguish a bound failure from a timeout.
    if (search.mode === "RELAX") {
      const result = await relaxedSearch(search, () => cancelled,
        (candidates, relaxation) => self.postMessage({type: "progress", candidates, relaxation}));
      self.postMessage({type: "result", ...result, interrupted: cancelled, seconds: (performance.now() - start) / 1000});
      return;
    }
    const result = usesHeuristic(search)
      ? {candidates: await heuristicSearch(search, () => cancelled, candidates => self.postMessage({type: "progress", candidates})), hasMore: false}
      : exactSearch(search);
    self.postMessage({type: "result", ...result, interrupted: cancelled, seconds: (performance.now() - start) / 1000});
  } catch (error) {
    self.postMessage({type: "error", error: error instanceof Error ? error.message : ""});
  } finally {
    running = false;
  }
});

