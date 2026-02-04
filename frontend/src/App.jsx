import { useEffect, useRef, useState } from "react";
import "./App.css";

const STORAGE_KEY = "chat_history";

export default function App() {
  // Stored strictly as:
  // [{ role: "user", content: "hi" }, { role: "assistant", content: "..." }]
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Simulated backend / RAG response
  const mockRagResponse = (query) => ({
    answer:
      "Evolution is the study of the changes in flora and fauna that have occurred over millions of years on earth, and to understand these changes, one must have an understanding of the context of origin of life, i.e., evolution of earth, of stars and indeed of the universe itself.",
    sources: ["6. Evolution.pdf"],
    tool_used: "rag_query_tool",
    rationale:
      `The answer was chosen because it directly addresses the query '${query}' and provides a clear and accurate explanation grounded in the retrieved source.`,
  });

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { role: "user", content: input };

    // Optimistic UI update (user message first)
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");

    try {
      //live API req code
      const res = await fetch("http://localhost:8000/chat/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_history: updatedMessages,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();

      const assistantMsg = {
        role: "assistant",
        content: data.answer || "No answer returned.",
        meta: {
          sources: data.sources || [],
          tool_used: data.tool_used || "",
          rationale: data.rationale || "",
        },
      };

      // testing code
      // const data = mockRagResponse();

      // const assistantMsg = {
      //   role: "assistant",
      //   content: data.answer || "No answer returned.",
      //   meta: {
      //     sources: data.sources || [],
      //     tool_used: data.tool_used || "",
      //     rationale: data.rationale || "",
      //   },
      // };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error("Error sending msg:", err);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ Error fetching response from server.",
          meta: { sources: [], tool_used: "error", rationale: String(err) },
        },
      ]);
    }
  };


  const clearChat = () => {
    localStorage.removeItem(STORAGE_KEY);
    setMessages([]);
  };


  return (
    <div className="chat-container">
      <header className="chat-header">
        <h2>Chat</h2>
        <button onClick={clearChat}>Clear</button>
      </header>

      <div className="chat-messages">
        {messages.map((m, i) => (
          <div key={i} className={`chat-row ${m.role}`}>
            {m.role === "assistant" && (
              <div className="chat-icon assistant-icon">🤖</div>
            )}

            <div className={`chat-bubble ${m.role}`}>
              <div className="content">{m.content}</div>

              {m.role === "assistant" && m.meta && (
                <div className="assistant-meta">
                  {Array.isArray(m.meta.sources) && m.meta.sources.length > 0 && (
                    <div>
                      <strong>Sources:</strong> {m.meta.sources.join(", ")}
                    </div>
                  )}
                  {m.meta.tool_used && (
                    <div>
                      <strong>Tool:</strong> {m.meta.tool_used}
                    </div>
                  )}
                  {m.meta.rationale && (
                    <div className="rationale">
                      <strong>Rationale:</strong> {m.meta.rationale}
                    </div>
                  )}
                </div>
              )}
            </div>

            {m.role === "user" && (
              <div className="chat-icon user-icon">🧑</div>
            )}
          </div>
        ))}

        <div ref={endRef} />
      </div>

      <div className="chat-input">
        <div className="chat-input-inner">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
            placeholder="Send a message..."
          />
          <button onClick={sendMessage}>➤</button>
        </div>
      </div>
    </div>
  );
}