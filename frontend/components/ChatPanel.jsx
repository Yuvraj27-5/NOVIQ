import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { formatRelativeTime } from "@/lib/formatters";
import { getRunPresentation, getRunStatusClassName } from "@/lib/runStatus";
import WorkspaceViewTabs from "@/components/WorkspaceViewTabs";

const DOCUMENT_PROMPT_STARTERS = [
  {
    label: "Summarize selected docs",
    buildPrompt: () => "Summarize the selected documents and highlight the main decisions, dates, and risks.",
  },
  {
    label: "Key facts",
    buildPrompt: () => "What are the most important facts, dates, and action items in the selected documents?",
  },
  {
    label: "Find specific terms",
    buildPrompt: () => "Search the selected documents for pricing, deadlines, renewal, termination, or obligation details.",
  },
];

function buildSourceId({ filename, section, ordinal }) {
  return [filename, section, ordinal].join("::");
}

function parseSourceHeader(line) {
  if (!line) {
    return null;
  }

  const patterns = [
    /\*\*\d+\.\s+From '(.+?)' \(section (\d+)\) - ([^:*]+):\*\*/,
    /\d+\.\s+From '(.+?)' \(section (\d+)\) - ([^:]+):?/,
  ];

  for (const pattern of patterns) {
    const match = line.match(pattern);
    if (match) {
      const [, filename, section, relevance] = match;
      return {
        filename: filename.trim(),
        section: section.trim(),
        relevance: relevance.trim(),
      };
    }
  }

  return null;
}

export function extractDocumentSources(actions) {
  const searchAction = (actions || []).find((action) => action?.tool === "search_documents");
  const output = String(searchAction?.output || "");
  const sources = [];
  let sourceOrdinal = 0;

  let currentSource = null;
  const excerptLines = [];

  const flushCurrentSource = () => {
    if (!currentSource) {
      return;
    }

    const excerpt = excerptLines.join(" ").trim();
    if (!excerpt) {
      currentSource = null;
      excerptLines.length = 0;
      return;
    }

    sourceOrdinal += 1;
    sources.push({
      id: buildSourceId({ ...currentSource, ordinal: sourceOrdinal }),
      ...currentSource,
      excerpt,
    });

    currentSource = null;
    excerptLines.length = 0;
  };

  for (const rawLine of output.split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }

    if (line.startsWith("*Found ") || line.startsWith("---")) {
      flushCurrentSource();
      continue;
    }

    const parsedHeader = parseSourceHeader(line);
    if (parsedHeader) {
      flushCurrentSource();
      currentSource = parsedHeader;
      continue;
    }

    if (currentSource) {
      excerptLines.push(line.replace(/^\*\*|\*\*$/g, "").trim());
    }
  }

  flushCurrentSource();
  return sources;
}

function AgentActions({ actions }) {
  if (!actions || actions.length === 0) {
    return null;
  }

  return (
    <details className="agent-actions">
      <summary className="agent-actions-summary">
        Tool activity
        <span className="agent-actions-count">
          {actions.length} step{actions.length === 1 ? "" : "s"}
        </span>
      </summary>

      <div className="agent-actions-body">
        {actions.map((action, idx) => (
          <article key={`${action.tool}-${idx}`} className="agent-action">
            <p className="action-tool">🔧 {action.tool}</p>
            <p>
              <span className="action-label">Input:</span> <code>{String(action.input ?? "")}</code>
            </p>
            <p>
              <span className="action-label">Output:</span> <code>{String(action.output ?? "")}</code>
            </p>
          </article>
        ))}
      </div>
    </details>
  );
}

function SourceCards({ actions }) {
  const sources = extractDocumentSources(actions);
  if (sources.length === 0) {
    return null;
  }

  return (
    <section className="source-card-list" aria-label="Document sources">
      {sources.map((source) => (
        <article key={source.id} className="source-card">
          <div className="source-card-header">
            <strong>{source.filename}</strong>
            <span className="source-card-meta">
              Section {source.section} • {source.relevance}
            </span>
          </div>
          <p>{source.excerpt}</p>
        </article>
      ))}
    </section>
  );
}

function ChatBubble({ message }) {
  if (message.isThinking) {
    return (
      <article className="chat-bubble assistant thinking" aria-live="polite">
        <div className="bubble-content">🤔 Thinking...</div>
      </article>
    );
  }

  const isUser = message.role === "user";

  return (
    <article className={`chat-bubble ${isUser ? "user" : "assistant"}`}>
      <div className="bubble-content">{message.content || ""}</div>
      {!isUser ? <SourceCards actions={message.agent_actions} /> : null}
      <AgentActions actions={message.agent_actions} />
      <p className="bubble-meta">
        {isUser ? "You" : "Agent"}
        {message.timestamp ? ` • ${formatRelativeTime(message.timestamp)}` : ""}
      </p>
    </article>
  );
}

const ChatPanel = forwardRef(function ChatPanel({
  currentView,
  currentConversationId,
  messages,
  currentConversationTitle,
  activeRun,
  isLoadingMessages,
  chatError,
  messageInput,
  isSending,
  selectedDocumentDetails = [],
  onChangeMessage,
  onChoosePromptStarter,
  onSendMessage,
  onFocusComposer,
}, messageInputRef) {
  const localMessageInputRef = useRef(null);

  useImperativeHandle(messageInputRef, () => localMessageInputRef.current, []);

  useEffect(() => {
    const input = localMessageInputRef.current;
    if (!input) {
      return;
    }

    input.style.height = "0px";
    input.style.height = `${Math.min(input.scrollHeight, 180)}px`;
  }, [messageInput]);

  const hasSelectedDocuments = selectedDocumentDetails.length > 0;
  const runPresentation = getRunPresentation(activeRun);

  return (
    <section className="chat-shell">
      <header className="app-header">
        <div>
          <WorkspaceViewTabs currentView={currentView} currentConversationId={currentConversationId} />
          <p className="eyebrow">NOVIQ · THINK. REMEMBER. ASSIST.</p>
          <h1>Your AI Personal Assistant</h1>
          <p className="header-subtitle">
            {currentConversationTitle || "Start typing to open a fresh conversation."}
          </p>
        </div>
      </header>

      {messages.length === 0 && !isLoadingMessages ? (
        <section className="noviq-welcome-banner" aria-label="Welcome to NOVIQ">
          <div className="noviq-welcome-copy">
            <p className="noviq-welcome-kicker">YOUR PERSONAL AI WORKSPACE</p>
            <h2>Welcome back. <span>Let’s make something meaningful.</span></h2>
            <p>Your intelligent assistant is ready to help you think, research, and work with your knowledge.</p>
            <div className="noviq-feature-chips">
              <span>✦ Smart Chat</span><span>▤ Document Q&amp;A</span><span>◎ Web Research</span><span>◈ Agent Tools</span>
            </div>
          </div>
          <div className="noviq-welcome-art" aria-hidden="true">
            <div className="noviq-art-orbit orbit-one" /><div className="noviq-art-orbit orbit-two" />
            <div className="noviq-art-core">N</div><span className="noviq-art-spark spark-one">✦</span><span className="noviq-art-spark spark-two">✧</span>
          </div>
        </section>
      ) : null}

      {hasSelectedDocuments && (
        <section className="active-context-bar">
          <div className="selected-documents-strip" aria-label="Selected documents">
            {selectedDocumentDetails.map((document, index) => (
              <span
                key={`${document.id || "document"}-${document.filename || "untitled"}-${index}`}
                className="context-chip selected-document-chip"
              >
                {document.filename}
              </span>
            ))}
          </div>
        </section>
      )}

      {hasSelectedDocuments ? (
        <section className="prompt-starter-bar" aria-label="Document prompt starters">
          <p className="prompt-starter-label">Ask about your selected documents</p>
          <div className="prompt-starter-list">
            {DOCUMENT_PROMPT_STARTERS.map((starter) => (
              <button
                key={starter.label}
                type="button"
                className="secondary-button prompt-starter-button"
                onClick={() => onChoosePromptStarter?.(starter.buildPrompt())}
              >
                {starter.label}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <main className="chat-stream" id="chat-container" aria-label="Conversation transcript">
        {isLoadingMessages && <p className="panel-note">Loading messages...</p>}

        {!isLoadingMessages && messages.length === 0 && (
          <section className="empty-state" aria-live="polite">
            <h3>What can I help you with?</h3>
            <p>Ask a question, explore an idea, or bring in a document. Your first message starts a new conversation.</p>
            <div className="hint-card">
              <strong>Tip:</strong> The composer stays ready when the page opens, when you return to the tab, and after the agent replies.
            </div>
            <button type="button" className="secondary-button empty-state-button" onClick={onFocusComposer}>
              Focus composer
            </button>
          </section>
        )}

        {!isLoadingMessages && messages.map((message) => <ChatBubble key={message.id} message={message} />)}

        {chatError && <p className="panel-error inline-error">{chatError}</p>}
      </main>

      {runPresentation ? (
        <section className="chat-run-status-bar" aria-label="Run status" aria-live="polite">
          <span
            className={`status-pill chat-run-status-pill ${getRunStatusClassName(runPresentation.status, runPresentation.transport)}`}
          >
            {runPresentation.shortLabel}
          </span>
          <div className="chat-run-status-copy">
            <strong>{runPresentation.label}</strong>
            {runPresentation.detail ? <p>{runPresentation.detail}</p> : null}
          </div>
        </section>
      ) : null}

      <footer className="chat-input-row">
        <textarea
          ref={localMessageInputRef}
          value={messageInput}
          className="chat-input"
          rows={1}
          placeholder="Message your agent..."
          onChange={(event) => onChangeMessage(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || event.keyCode === 229) {
              return;
            }

            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onSendMessage();
            }
          }}
          disabled={isSending}
        />

        <button
          type="button"
          className="primary-button send-button"
          onClick={onSendMessage}
          disabled={isSending}
        >
          {isSending ? "Sending..." : "Send"}
        </button>
      </footer>
    </section>
  );
});

export default ChatPanel;
