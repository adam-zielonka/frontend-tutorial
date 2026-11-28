export type CaseResult = {
  /** "CounterStore › reset": the describe names and the test name. */
  name: string; title: string; groups: string[];
  status: 'passed' | 'failed' | 'todo';
  message?: string;
  /** Formatted values of a failed toBe, toEqual or toHaveLength. */
  expected?: string; received?: string;
  /** The line of Store.test.ts that threw, when the stack names it. */
  line?: number;
};
export type TestReport = {results: CaseResult[]} | {
  error: string;
  /** The file could not be read (transform failed). */
  syntax?: {file: string};
  /** The file threw while loading, before any test ran. */
  runtime?: {file: string; message: string; line?: number};
};

// The sandbox document is inline, so no static .html URL can be redirected away
// (docusaurus serve rewrites *.html to clean URLs without the base path).
// It has an opaque origin; only its parent supplies a worker, and the private
// port belongs to exactly one run.
const sandbox = `<!doctype html>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; worker-src blob:">
<script>
  window.addEventListener('message', event => {
    if (event.source !== parent || !event.ports[0]) return;
    const port = event.ports[0];
    let worker;
    try {
      const url = URL.createObjectURL(new Blob([event.data.source], {type: 'text/javascript'}));
      worker = new Worker(url);
      URL.revokeObjectURL(url);
      const results = new MessageChannel();
      results.port1.onmessage = ({data}) => { worker.terminate(); port.postMessage(data); };
      window.addEventListener('pagehide', () => worker.terminate(), {once: true});
      worker.onerror = event => { worker.terminate(); port.postMessage({error: event.message || 'Test worker failed.'}); };
      worker.postMessage(event.data.files, [results.port2]);
      port.postMessage({started: true});
    } catch (error) {
      port.postMessage({error: String(error.message || error)});
    }
  }, {once: true});
</script>`;

const startTimeout = 5_000;

export async function runBrowserTests(base: string, files: Record<string, string>, signal: AbortSignal): Promise<TestReport> {
  const response = await fetch(base + 'worker.js', {signal});
  if (!response.ok) throw Error('Could not load the lesson test runner.');
  const source = await response.text();
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    const channel = new MessageChannel();
    // A runner that never starts is not a slow test; report it separately.
    const starting = window.setTimeout(() => {
      cleanup();
      reject(Error('Could not start the lesson test runner. Reload the page and try again.'));
    }, startTimeout);
    function cleanup() {
      window.clearTimeout(starting);
      channel.port1.close();
      frame.remove();
      signal.removeEventListener('abort', abort);
    }
    function abort() {
      cleanup();
      reject(signal.reason);
    }
    signal.addEventListener('abort', abort, {once: true});
    channel.port1.onmessage = ({data}) => {
      if (data?.started) {
        window.clearTimeout(starting);
        return;
      }
      cleanup();
      resolve(data);
    };
    frame.hidden = true;
    frame.title = 'Lesson test sandbox';
    frame.sandbox.add('allow-scripts');
    frame.onload = () => frame.contentWindow?.postMessage({source, files}, '*', [channel.port2]);
    frame.srcdoc = sandbox;
    document.body.append(frame);
  });
}
