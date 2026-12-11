import { useCallback, useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../api/http";
import { getProductionResult } from "../api/productionResults";
import type { ProductionResults } from "../types/productionResults";
import "./ProductionLookup.css";

function Results({ result }: { result: ProductionResults }) {
  const { testing, qa } = result;
  const rows = [
    ["Thrust", testing.thrust, testing.standardThrust],
    ["Efficiency", testing.overallEfficiency, testing.standardOverallEfficiency],
    ["Vibrations", testing.maxVibrations, testing.standardMaxVibrations],
    ["Blade weight", qa.bladeWeight, qa.standardWeight],
    ["Balance", qa.staticBalanced, qa.standardBalanced],
    ["Aesthetics", qa.aesthetics, qa.standardAesthetics],
  ] as const;
  return <section>
    <h2>Results for {result.propId}</h2><p>Client ID · {result.clientId}</p>
    <table aria-label="Prop measurements and standards"><thead><tr>
      <th scope="col">Measurement</th><th scope="col">Result</th><th scope="col">Standard</th>
    </tr></thead><tbody>{rows.map(([name, actual, standard]) =>
      <tr key={name}><th scope="row">{name}</th><td>{actual?.trim() || "—"}</td><td>{standard?.trim() || "—"}</td></tr>
    )}</tbody></table>
  </section>;
}

export default function ProductionLookup() {
  const { logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      setError("Could not confirm logout.");
      setLoggingOut(false);
    }
  }
  const [client, setClient] = useState("");
  const [prop, setProp] = useState("");
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ProductionResults | null>(null);
  const [error, setError] = useState("");
  function clear() { setError(""); setResult(null); }
  const onScan = useCallback((value: string) => {
    setScanning(false);
    setResult(null);
    setProp(value.length <= 128 ? value : "");
    setError(value.length <= 128 ? "" : "Enter the prop ID printed on the label.");
  }, []);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    clear();
    if (!client.trim() || !prop.trim()) {
      setError("Enter your client ID and prop ID.");
      return;
    }
    setScanning(false);
    setBusy(true);
    try { setResult(await getProductionResult(prop, client)); }
    catch (err) {
      setError(err instanceof ApiError && err.status === 404
        ? "No prop found for this client ID." : "Couldn’t look up this prop. Please try again.");
    } finally { setBusy(false); }
  }
  return <main className="production-lookup">
    <header>
      <div className="lookup-header-row">
        <small>Nautical Wings</small>
        <button type="button" className="lookup-logout" onClick={handleLogout} disabled={loggingOut}>
          {loggingOut ? "Logging out…" : "Log out"}
        </button>
      </div>
      <h1>Prop production results</h1>
    <p>Enter your client ID, then scan or type the ID on your prop.</p></header>
    <form onSubmit={submit}>
      <label>Client ID<input required maxLength={128} autoCapitalize="none" spellCheck={false} readOnly={busy} value={client}
        onChange={e => { setClient(e.target.value); clear(); }} /></label>
      <label>Prop ID<input required maxLength={128} autoCapitalize="none" spellCheck={false} readOnly={busy} value={prop}
        onChange={e => { setProp(e.target.value); clear(); }} /></label>
      <button className="primary" disabled={busy}>{busy ? "Searching…" : "Find prop"}</button>
    </form>
    {error && <p role="alert">{error}</p>}
    <div aria-live="polite">{result && <Results result={result} />}</div>
  </main>;
}
