/**
 * AI Assistant Jsx: React interface and interaction logic.
 * Defines the module's responsibilities and public behavior.
 */
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { aiAssistantService } from "../../services/ai-assistant/ai-assistant.service";
import styles from "./AI-Assistant.module.css";
/**
 * AIAssistant for this module's workflow.
 */
export default function AIAssistant() {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const scrollRef = useRef(null);
    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);
    /**
     * Handle Send for this module's workflow.
     */
    const handleSend = async (event) => {
        event?.preventDefault();
        const question = input.trim();
        if (!question || loading)
            return;
        if (question.length > 4000) {
            setError("Your question must be 4,000 characters or fewer.");
            return;
        }
        const history = messages.slice(-20);
        setMessages((previous) => [...previous, { role: "user", content: question }]);
        setInput("");
        setError("");
        setLoading(true);
        try {
            const result = await aiAssistantService.getAnswer(question, history);
            const answer = result?.data?.answer;
            if (result?.success !== true || typeof answer !== "string" || !answer.trim()) {
                throw new Error("The assistant returned an empty or unexpected response.");
            }
            setMessages((previous) => [...previous, { role: "ai", content: answer }]);
        }
        catch (err) {
            setError(err?.response?.data?.msg || err?.response?.data?.message || err.message || "Unable to connect to the AI assistant.");
        }
        finally {
            setLoading(false);
        }
    };
    return (<div className={styles.chatContainer}>
      <div className={styles.chatBox} aria-live="polite">
        {messages.length === 0 && <div className={styles.emptyState}>Ask a programming question. The assistant can also use your uploaded knowledge-base documents when relevant.</div>}
        {messages.map((message, index) => (<div key={`${message.role}-${index}`} className={`${styles.message} ${styles[message.role]}`}>
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>))}
        {loading && <div className={styles.loading}>Assistant is thinking…</div>}
        <div ref={scrollRef}/>
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <form className={styles.inputArea} onSubmit={handleSend}>
        <textarea value={input} onChange={(event) => { setInput(event.target.value); if (error)
        setError(""); }} placeholder="Ask me from your knowledge base and beyond…" aria-label="Ask the AI assistant" rows={2} maxLength={4000} disabled={loading}/>
        <button type="submit" disabled={loading || !input.trim()}>{loading ? "Sending…" : "Send"}</button>
      </form>
    </div>);
}
