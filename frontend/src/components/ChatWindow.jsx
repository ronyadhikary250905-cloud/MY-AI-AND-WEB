

import { useEffect, useRef } from "react";

import Message from "./Message";
import ChatInput from "./ChatInput";

import { Bot, Wifi, WifiOff, LoaderCircle } from "lucide-react";

function ChatWindow({
  messages,
  onSendMessage,
  onImageGenerated,
  backendStatus,
  isLoading,
  chatTitle,
  chatId
}) {
  const chatContainerRef = useRef(null);
  const messagesListRef = useRef(null);

  useEffect(() => {
    const container = chatContainerRef.current;

    if (!container) return;

    const scrollToBottom = () => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth"
      });
    };

    const frame = requestAnimationFrame(scrollToBottom);

    return () => cancelAnimationFrame(frame);

  }, [messages, isLoading, chatId]);

  return (
    <main className="main-content">

      {/* HEADER */}

      <header className="topbar">

        <div className="topbar-title">
          <h3>{chatTitle || "New Conversation"}</h3>
          <span>Your AI workspace</span>
        </div>

        <div className={`backend-status ${backendStatus}`}>

          <span className="status-dot"></span>

          {backendStatus === "checking" && (
            <>
              <LoaderCircle size={14} className="spin" />
              Connecting
            </>
          )}

          {backendStatus === "connected" && (
            <>
              <Wifi size={14} />
              Backend Connected
            </>
          )}

          {backendStatus === "disconnected" && (
            <>
              <WifiOff size={14} />
              Backend Offline
            </>
          )}

        </div>

      </header>

      {/* CHAT CONTAINER */}

      <section
        className="chat-container"
        ref={chatContainerRef}
      >

        {messages.length === 0 ? (

          <div className="welcome-message">

            <div className="welcome-icon">
              <Bot size={36} />
            </div>

            <h1>
              Welcome to <span>Sigma Prime AI</span>
            </h1>

            <p className="welcome-subtitle">
              Your Intelligence. Beyond Limits.
            </p>

            <p className="welcome-description">
              Chat, learn and understand your documents
              with AI-powered RAG technology.
            </p>

          </div>

        ) : (

          <div
            className="messages-list"
            ref={messagesListRef}
          >

            {messages.map((message, index) => (

              <Message
                key={
                  message.id ||
                  message._id ||
                  message.image?.fileId ||
                  index
                }
                message={message}
                chatId={chatId}
              />

            ))}

            {isLoading && (

              <div className="message assistant-message">

                <div className="message-avatar">
                  <Bot size={20} />
                </div>

                <div className="message-content">
                  <div className="thinking-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                    <p>Thinking...</p>
                  </div>
                </div>

              </div>

            )}

          </div>

        )}

      </section>

      {/* INPUT AREA */}

      <ChatInput
        onSendMessage={onSendMessage}
        onImageGenerated={onImageGenerated}
        chatId={chatId}
      />

    </main>
  );
}

export default ChatWindow;