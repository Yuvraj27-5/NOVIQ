import Link from "next/link";
import { formatRelativeTime, truncateText } from "@/lib/formatters";
import { getRunPresentation } from "@/lib/runStatus";

export default function ConversationList({
  conversations, currentConversationId, currentView = "chat", runStateByConversation, isLoading, error,
  isCollapsed, onToggleCollapse, onCreateConversation, onSelectConversation,
}) {
  return (
    <aside className={`panel panel-left ${isCollapsed ? "collapsed" : ""}`}>
      {!isCollapsed && (
        <>
          <div className="noviq-brand">
            <span className="noviq-mark" aria-hidden="true">N</span>
            <span><strong>NOVIQ</strong><small>Your AI Operating System</small></span>
          </div>
          <button className="collapse-button" type="button" onClick={onToggleCollapse} aria-label="Collapse conversations">⮜</button>
          <nav className="noviq-side-nav" aria-label="Main navigation">
            <Link href="/" className={`noviq-nav-link ${currentView === "chat" ? "active" : ""}`} aria-current={currentView === "chat" ? "page" : undefined}><span>⌂</span>Home</Link>
            <a href="#chat-container" className="noviq-nav-link"><span>▤</span>Chat</a>
            <a href="#documents" className="noviq-nav-link" onClick={(event) => { event.preventDefault(); document.getElementById("noviq-context-tab")?.click(); }}><span>▧</span>Documents</a>
            <Link href="/activity" className={`noviq-nav-link ${currentView === "activity" ? "active" : ""}`} aria-current={currentView === "activity" ? "page" : undefined}><span>◷</span>Activity</Link>
            <Link href="/metrics" className={`noviq-nav-link ${currentView === "metrics" ? "active" : ""}`} aria-current={currentView === "metrics" ? "page" : undefined}><span>▥</span>Metrics</Link>
            <a href="#tools" className="noviq-nav-link" onClick={(event) => { event.preventDefault(); document.getElementById("noviq-tools-tab")?.click(); }}><span>✧</span>Tools</a>
          </nav>
          <div className="noviq-sidebar-divider" />
          <div className="panel-header noviq-session-heading">
            <p className="eyebrow">Your workspace</p><h2>Recent chats</h2>
          </div>
          <button className="primary-button" type="button" onClick={onCreateConversation}>＋ New Chat</button>
          <div className="panel-body scrollable noviq-conversation-list">
            {isLoading && <p className="panel-note">Loading conversations...</p>}
            {!isLoading && error && <p className="panel-error">{error}</p>}
            {!isLoading && !error && conversations.length === 0 && <p className="panel-note">No conversations yet.</p>}
            {!isLoading && !error && conversations.map((conversation) => {
              const isActive = conversation.id === currentConversationId;
              const runPresentation = getRunPresentation(runStateByConversation?.[conversation.id]);
              return (
                <button key={conversation.id} type="button"
                  className={`conversation-card ${isActive ? "active" : ""}`}
                  onClick={() => onSelectConversation(conversation.id)}>
                  <span className="conversation-title">{truncateText(conversation.title, 45)}</span>
                  <span className="conversation-meta-row">
                    <span className="conversation-date">{formatRelativeTime(conversation.updated_at)}</span>
                    {runPresentation?.shortLabel && <span className={`conversation-status ${runPresentation.tone}`}>{runPresentation.shortLabel}</span>}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="noviq-sidebar-footer">
            <div className="noviq-pro-card"><span className="noviq-pro-icon">✦</span><strong>NOVIQ Pro</strong><small>Unlock advanced features</small></div>
            <div className="noviq-profile"><span className="noviq-avatar">N</span><span><strong>Personal workspace</strong><small>Private beta</small></span></div>
          </div>
        </>
      )}
    </aside>
  );
}
