import { useState, type FormEvent } from "react";
import { Box, LogOut, ScanLine, Search, UserRound, Radio } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/logo.png";
import { ApiError } from "../api/http";
import { getProductionResult } from "../api/productionResults";
import PropScanner from "../components/PropScanner";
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

  return (
    <section className="lookup-results" aria-labelledby="results-heading">
      <h2 id="results-heading">Results for {result.propId}</h2>
      <p>Client ID · {result.clientId}</p>
      <div className="lookup-table-wrap">
        <table aria-label="Prop measurements and standards">
          <thead><tr><th scope="col">Measurement</th><th scope="col">Result</th><th scope="col">Standard</th></tr></thead>
          <tbody>
            {rows.map(([name, actual, standard]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{actual?.trim() || "—"}</td>
                <td>{standard?.trim() || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function ProductionLookup() {
  const { logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const [client, setClient] = useState("");
  const [prop, setProp] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ProductionResults | null>(null);
  const [error, setError] = useState("");

  function clear() {
    setError("");
    setResult(null);
  }


  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      setError("Could not confirm logout.");
      setLoggingOut(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    clear();
    if (!client.trim() || !prop.trim()) {
      setError("Enter your client ID and prop ID.");
      return;
    }
    setBusy(true);
    try {
      setResult(await getProductionResult(prop, client));
    } catch (err) {
      setError(err instanceof ApiError && err.status === 404
        ? "No prop found for this client ID."
        : "Couldn’t look up this prop. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="production-lookup">
      <div className="lookup-shell">
        <header className="lookup-site-header">
          <img className="lookup-logo" src={logo} alt="Nautical Wings Aerospace" />
          <button className="lookup-logout" type="button" onClick={handleLogout} disabled={loggingOut}>
            <LogOut size={19} aria-hidden="true" />
            {loggingOut ? "Logging out…" : "Log out"}
          </button>
        </header>

        <div className="lookup-content">
          <section className="lookup-panel" aria-labelledby="lookup-heading">
            <div className="lookup-emblem" aria-hidden="true">
              <ScanLine className="lookup-emblem-frame" size={100} strokeWidth={1.15} />
              <Radio className="lookup-emblem-icon" size={55} strokeWidth={1.3} />
            </div>
            <h1 id="lookup-heading">Prop Production <span>Results</span></h1>
            <p className="lookup-intro">Enter your client ID and the ID on your prop.</p>

            <form className="lookup-form" onSubmit={submit}>
              <div className="lookup-fields">
                <div className="lookup-field">
                  <label htmlFor="client-id"><UserRound size={21} aria-hidden="true" />Client ID</label>
                  <input
                    id="client-id"
                    required
                    maxLength={128}
                    autoCapitalize="none"
                    autoComplete="off"
                    spellCheck={false}
                    readOnly={busy}
                    placeholder="Enter client ID"
                    value={client}
                    onChange={event => { setClient(event.target.value); clear(); }}
                  />
                </div>
                <div className="lookup-field">
                  <label htmlFor="prop-id"><Box size={21} aria-hidden="true" />Prop ID</label>
                  <input
                      id="prop-id"
                      required
                      maxLength={128}
                      autoCapitalize="none"
                      autoComplete="off"
                      spellCheck={false}
                      readOnly={busy}
                      placeholder="Enter prop ID"
                      value={prop}
                      onChange={event => { setProp(event.target.value); clear(); }}
                    />
                </div>
              </div>
              <button className="lookup-submit" type="submit" disabled={busy}>
                <Search size={25} aria-hidden="true" />
                {busy ? "Searching…" : "Find prop"}
              </button>
            </form>
            {error && <p className="lookup-error" role="alert">{error}</p>}
          </section>
          <div className="lookup-result-slot" aria-live="polite">
            {result && <Results result={result} />}
          </div>
        </div>
      </div>
    </main>
  );
}


