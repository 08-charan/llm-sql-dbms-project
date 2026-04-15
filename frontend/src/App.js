import React, { useState, useRef, useEffect } from "react";

const API_URL = "http://localhost:8000";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --gold: #C9A84C;
    --gold-light: #E8C97A;
    --gold-dim: rgba(201,168,76,0.15);
    --gold-border: rgba(201,168,76,0.3);
    --bg-base: #080C10;
    --bg-panel: rgba(12,18,26,0.95);
    --bg-card: rgba(255,255,255,0.04);
    --bg-card-hover: rgba(255,255,255,0.07);
    --text-primary: #F0EDE6;
    --text-secondary: rgba(240,237,230,0.55);
    --text-dim: rgba(240,237,230,0.3);
    --border-subtle: rgba(255,255,255,0.06);
    --border-card: rgba(255,255,255,0.09);
    --accent-blue: #3B82F6;
    --accent-green: #10B981;
    --shadow-gold: 0 0 40px rgba(201,168,76,0.08);
    --radius-sm: 8px;
    --radius-md: 14px;
    --radius-lg: 20px;
    --radius-xl: 28px;
  }

  html, body { height: 100%; }

  body {
    font-family: 'DM Sans', sans-serif;
    background: var(--bg-base);
    color: var(--text-primary);
    min-height: 100vh;
    overflow: hidden;
  }

  /* Ambient background */
  .ambient {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 0;
    overflow: hidden;
  }
  .ambient::before {
    content: '';
    position: absolute;
    width: 700px; height: 700px;
    top: -200px; left: -150px;
    background: radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 70%);
    border-radius: 50%;
    animation: drift1 20s ease-in-out infinite alternate;
  }
  .ambient::after {
    content: '';
    position: absolute;
    width: 500px; height: 500px;
    bottom: -100px; right: -100px;
    background: radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 70%);
    border-radius: 50%;
    animation: drift2 16s ease-in-out infinite alternate;
  }
  @keyframes drift1 { from { transform: translate(0,0) scale(1); } to { transform: translate(60px,40px) scale(1.1); } }
  @keyframes drift2 { from { transform: translate(0,0); } to { transform: translate(-40px,-30px); } }

  .shell {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    height: 100vh;
    max-width: 1000px;
    margin: 0 auto;
    padding: 20px 20px 0;
  }

  /* Header */
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 0 20px;
    border-bottom: 1px solid var(--border-subtle);
    flex-shrink: 0;
  }
  .header-left {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .logo-ring {
    width: 44px; height: 44px;
    border-radius: 12px;
    background: var(--gold-dim);
    border: 1px solid var(--gold-border);
    display: flex; align-items: center; justify-content: center;
    font-size: 20px;
    flex-shrink: 0;
  }
  .header-title {
    font-family: 'Syne', sans-serif;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.3px;
    color: var(--text-primary);
  }
  .header-sub {
    font-size: 12px;
    color: var(--text-secondary);
    margin-top: 2px;
    letter-spacing: 0.4px;
  }
  .status-pill {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    border-radius: 20px;
    background: rgba(16,185,129,0.1);
    border: 1px solid rgba(16,185,129,0.2);
    font-size: 12px;
    color: #6EE7B7;
    letter-spacing: 0.3px;
  }
  .status-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: #10B981;
    animation: pulse-dot 2s ease-in-out infinite;
  }
  @keyframes pulse-dot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.5; transform: scale(0.8); }
  }

  /* Chat area */
  .chat-area {
    flex: 1;
    overflow-y: auto;
    padding: 30px 0;
    scrollbar-width: thin;
    scrollbar-color: rgba(255,255,255,0.1) transparent;
  }
  .chat-area::-webkit-scrollbar { width: 4px; }
  .chat-area::-webkit-scrollbar-track { background: transparent; }
  .chat-area::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }

  /* Welcome */
  .welcome {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 60px 0 40px;
    text-align: center;
    animation: fadeUp 0.6s ease both;
  }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  .welcome-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 16px;
    border-radius: 20px;
    background: var(--gold-dim);
    border: 1px solid var(--gold-border);
    font-size: 11px;
    font-weight: 500;
    color: var(--gold-light);
    letter-spacing: 1.2px;
    text-transform: uppercase;
    margin-bottom: 24px;
  }
  .welcome-title {
    font-family: 'Syne', sans-serif;
    font-size: 38px;
    font-weight: 800;
    line-height: 1.15;
    letter-spacing: -1px;
    background: linear-gradient(135deg, #F0EDE6 30%, var(--gold-light) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 14px;
    max-width: 520px;
  }
  .welcome-desc {
    font-size: 15px;
    color: var(--text-secondary);
    margin-bottom: 40px;
    line-height: 1.6;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    justify-content: center;
    max-width: 640px;
  }
  .chip {
    padding: 10px 18px;
    border-radius: 30px;
    background: var(--bg-card);
    border: 1px solid var(--border-card);
    font-size: 13.5px;
    color: var(--text-primary);
    cursor: pointer;
    transition: all 0.2s ease;
    letter-spacing: -0.1px;
  }
  .chip:hover {
    background: var(--bg-card-hover);
    border-color: var(--gold-border);
    color: var(--gold-light);
    transform: translateY(-1px);
  }

  /* Messages */
  .msg-row {
    display: flex;
    margin-bottom: 20px;
    animation: fadeUp 0.3s ease both;
  }
  .msg-row.user { justify-content: flex-end; }

  .bubble-user {
    max-width: 60%;
    padding: 12px 18px;
    border-radius: 18px 18px 4px 18px;
    background: linear-gradient(135deg, rgba(201,168,76,0.25), rgba(201,168,76,0.12));
    border: 1px solid var(--gold-border);
    font-size: 14.5px;
    line-height: 1.6;
    color: var(--text-primary);
  }

  .bubble-bot {
    width: 100%;
    background: var(--bg-card);
    border: 1px solid var(--border-card);
    border-radius: 4px 18px 18px 18px;
    overflow: hidden;
  }

  .bot-header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--border-subtle);
  }
  .bot-avatar {
    width: 26px; height: 26px;
    border-radius: 8px;
    background: var(--gold-dim);
    border: 1px solid var(--gold-border);
    display: flex; align-items: center; justify-content: center;
    font-size: 13px;
    flex-shrink: 0;
  }
  .bot-name {
    font-size: 12px;
    font-weight: 500;
    color: var(--gold-light);
    letter-spacing: 0.5px;
  }
  .bot-body { padding: 16px; }

  /* SQL detail */
  .sql-toggle {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    font-size: 12px;
    color: var(--text-secondary);
    padding: 6px 0;
    user-select: none;
    list-style: none;
    margin-bottom: 12px;
    transition: color 0.2s;
  }
  .sql-toggle:hover { color: var(--gold-light); }
  .sql-toggle::marker { display: none; }
  details[open] .sql-toggle { color: var(--gold-light); }
  .sql-block {
    background: rgba(0,0,0,0.4);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 12px 14px;
    font-family: 'JetBrains Mono', 'Fira Code', monospace;
    font-size: 12px;
    color: #93C5FD;
    overflow-x: auto;
    margin-bottom: 14px;
    line-height: 1.7;
    white-space: pre;
  }

  /* Result stats */
  .result-stats {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 14px;
  }
  .stat-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 500;
  }
  .stat-badge.ok {
    background: rgba(16,185,129,0.1);
    border: 1px solid rgba(16,185,129,0.2);
    color: #6EE7B7;
  }
  .stat-badge.count {
    background: rgba(201,168,76,0.1);
    border: 1px solid var(--gold-border);
    color: var(--gold-light);
  }

  /* Table */
  .tbl-wrap {
    border-radius: var(--radius-md);
    border: 1px solid var(--border-card);
    overflow: hidden;
    overflow-x: auto;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13.5px;
  }
  thead tr {
    background: rgba(201,168,76,0.06);
    border-bottom: 1px solid var(--border-card);
  }
  th {
    padding: 11px 16px;
    text-align: left;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    color: var(--gold);
    white-space: nowrap;
  }
  td {
    padding: 11px 16px;
    border-top: 1px solid var(--border-subtle);
    color: var(--text-primary);
    white-space: nowrap;
  }
  tbody tr { transition: background 0.15s; }
  tbody tr:hover { background: rgba(255,255,255,0.03); }
  tbody tr:nth-child(even) { background: rgba(255,255,255,0.015); }
  tbody tr:nth-child(even):hover { background: rgba(255,255,255,0.035); }

  .empty-state {
    padding: 30px;
    text-align: center;
    color: var(--text-dim);
    font-size: 14px;
    font-style: italic;
  }

  /* Error */
  .error-box {
    padding: 14px;
    border-radius: var(--radius-sm);
    background: rgba(239,68,68,0.08);
    border: 1px solid rgba(239,68,68,0.2);
    color: #FCA5A5;
    font-size: 13.5px;
  }

  /* Loader */
  .loading-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 16px;
    animation: fadeUp 0.3s ease both;
  }
  .loading-dots {
    display: flex; gap: 4px;
  }
  .loading-dots span {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: var(--gold);
    animation: bounce 1.2s ease-in-out infinite;
  }
  .loading-dots span:nth-child(2) { animation-delay: 0.15s; }
  .loading-dots span:nth-child(3) { animation-delay: 0.3s; }
  @keyframes bounce { 0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; } 40% { transform: scale(1); opacity: 1; } }
  .loading-text {
    font-size: 13px;
    color: var(--text-secondary);
    letter-spacing: 0.2px;
  }

  /* Input area */
  .input-area {
    padding: 16px 0 20px;
    flex-shrink: 0;
  }
  .input-row {
    display: flex;
    gap: 10px;
    align-items: center;
    background: rgba(255,255,255,0.05);
    border: 1px solid var(--border-card);
    border-radius: 16px;
    padding: 6px 6px 6px 18px;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .input-row:focus-within {
    border-color: var(--gold-border);
    box-shadow: 0 0 0 3px rgba(201,168,76,0.08);
  }
  .input-box {
    flex: 1;
    background: none;
    border: none;
    outline: none;
    font-family: 'DM Sans', sans-serif;
    font-size: 14.5px;
    color: var(--text-primary);
    padding: 6px 0;
  }
  .input-box::placeholder { color: var(--text-dim); }
  .send-btn {
    width: 40px; height: 40px;
    border-radius: 10px;
    border: none;
    background: linear-gradient(135deg, var(--gold), #A07828);
    color: #080C10;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.2s;
    flex-shrink: 0;
  }
  .send-btn:hover { transform: scale(1.05); filter: brightness(1.1); }
  .send-btn:active { transform: scale(0.97); }
  .send-btn svg { width: 18px; height: 18px; }

  .input-hint {
    text-align: center;
    font-size: 11.5px;
    color: var(--text-dim);
    margin-top: 10px;
    letter-spacing: 0.2px;
  }
`;

export default function App() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const chatRef = useRef(null);

  const suggestedPrompts = [
    "Which students have Python skills?",
    "How many students got offers above 30 LPA?",
    "Which companies are visiting for on-campus drives?",
    "Top 5 highest packages this year?",
    "List students with multiple offers",
  ];

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleAsk = async (textToAsk) => {
    const finalQuestion = typeof textToAsk === "string" ? textToAsk : question;
    if (!finalQuestion.trim()) return;

    setMessages((prev) => [...prev, { role: "user", text: finalQuestion }]);
    setQuestion("");
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: finalQuestion }),
      });
      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          success: data.success,
          sql: data.sql_query,
          results: data.results,
          count: data.row_count,
          error: data.error_message,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", success: false, error: "Connection error. Is FastAPI running?" },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderTable = (results) => {
    if (!results || results.length === 0)
      return <div className="empty-state">No matching records found.</div>;

    const columns = Object.keys(results[0]);
    return (
      <div className="tbl-wrap">
        <table>
          <thead>
            <tr>{columns.map((col) => <th key={col}>{col.replace(/_/g, " ")}</th>)}</tr>
          </thead>
          <tbody>
            {results.map((row, i) => (
              <tr key={i}>
                {columns.map((col) => <td key={col}>{String(row[col])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <>
      <style>{styles}</style>
      <div className="ambient" />

      <div className="shell">
        {/* Header */}
        <header className="header">
          <div className="header-left">
            <div className="logo-ring">🎓</div>
            <div>
              <div className="header-title">CDC Placement Intelligence</div>
              <div className="header-sub">IIT Kharagpur · Powered by AI</div>
            </div>
          </div>
          <div className="status-pill">
            <div className="status-dot" />
            Live
          </div>
        </header>

        {/* Chat */}
        <div className="chat-area" ref={chatRef}>
          {messages.length === 0 && (
            <div className="welcome">
              <div className="welcome-badge">✦ Natural Language Query</div>
              <h1 className="welcome-title">Ask anything about placements</h1>
              <p className="welcome-desc">
                Students · Packages · Companies · Skills · Offers
              </p>
              <div className="chips">
                {suggestedPrompts.map((p, i) => (
                  <button key={i} className="chip" onClick={() => handleAsk(p)}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`msg-row ${msg.role}`}>
              {msg.role === "user" ? (
                <div className="bubble-user">{msg.text}</div>
              ) : (
                <div className="bubble-bot">
                  <div className="bot-header">
                    <div className="bot-avatar">✦</div>
                    <span className="bot-name">CDC Query Engine</span>
                  </div>
                  <div className="bot-body">
                    {msg.success ? (
                      <>
                        <details>
                          <summary className="sql-toggle">
                            <span>⟨/⟩</span> View generated SQL
                          </summary>
                          <div className="sql-block">{msg.sql}</div>
                        </details>
                        <div className="result-stats">
                          <span className="stat-badge ok">✓ Success</span>
                          <span className="stat-badge count">
                            {msg.count} {msg.count === 1 ? "record" : "records"} found
                          </span>
                        </div>
                        {renderTable(msg.results)}
                      </>
                    ) : (
                      <div className="error-box">⚠ {msg.error}</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="loading-row">
              <div className="loading-dots">
                <span /><span /><span />
              </div>
              <span className="loading-text">Querying placement database…</span>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="input-area">
          <div className="input-row">
            <input
              className="input-box"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAsk()}
              placeholder="Ask anything about placements…"
            />
            <button className="send-btn" onClick={() => handleAsk()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
          <p className="input-hint">Press Enter to send · Results powered by AI-generated SQL</p>
        </div>
      </div>
    </>
  );
}