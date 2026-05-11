import { useEffect, useRef, useState } from "react";
import { Client } from "appwrite";

export interface ChatMessage {
  $id: string;
  // chat es la back-relation a chats. Appwrite la autopopula como objeto
  // ({ $id, ... }), pero al crear sólo se pasa el ID. Aceptamos ambos.
  chat?: string | { $id: string } | null;
  senderId: string;
  // senderName es opcional — los chats nuevos no lo guardan, lo derivamos
  // del peerName/userId al renderizar.
  senderName?: string | null;
  content: string;
  $createdAt: string;
}

function getMessageChatId(payload: any): string | null {
  const rel = payload?.chat;
  if (!rel) return null;
  return typeof rel === "string" ? rel : (rel.$id ?? null);
}

interface ChatProps {
  chatId: string;
  viewerRole: "buyer" | "company";
  peerName: string;
  peerAvatar?: string | null;
  peerLink?: string | null;
  initialStatus: "pending" | "accepted" | "rejected";
  userId: string;
  initialMessages: ChatMessage[];
  endpoint: string;
  projectId: string;
  databaseId: string;
  messagesCollection: string;
  chatsCollection: string;
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getInitials(name: string) {
  return name.slice(0, 2).toUpperCase();
}

export default function Chat({
  chatId,
  viewerRole,
  peerName,
  peerAvatar,
  peerLink,
  initialStatus,
  userId,
  initialMessages,
  endpoint,
  projectId,
  databaseId,
  messagesCollection,
  chatsCollection,
}: ChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [status, setStatus] =
    useState<ChatProps["initialStatus"]>(initialStatus);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const messagesAreaRef = useRef<HTMLDivElement>(null);

  const isBuyer = viewerRole === "buyer";
  const isPending = status === "pending";

  // El comprador NO puede escribir mientras el chat está pendiente.
  // La empresa SÍ puede — su primer mensaje implícitamente acepta el chat.
  const canSend = isBuyer ? !isPending : true;

  // Pending UI:
  //  - Comprador: "Esperando confirmación" mientras no hay mensajes
  //  - Empresa: card explicando "solicitud de contacto" hasta que escriba
  const showPendingState = isPending && messages.length === 0;

  // Scroll al fondo cuando llegan mensajes
  useEffect(() => {
    const el = messagesAreaRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages.length, showPendingState]);

  // Suscripciones realtime: mensajes del chat + cambios del documento del chat
  useEffect(() => {
    let cancelled = false;
    let unsubMessages: (() => void) | null = null;
    let unsubChat: (() => void) | null = null;

    async function setup() {
      const client = new Client().setEndpoint(endpoint).setProject(projectId);

      try {
        const res = await fetch("/api/auth/jwt");
        if (res.ok) {
          const { jwt } = await res.json();
          if (!cancelled && jwt) client.setJWT(jwt);
        }
      } catch {
        /* sin JWT solo recibirá los mensajes públicos */
      }

      if (cancelled) return;

      unsubMessages = client.subscribe(
        `databases.${databaseId}.collections.${messagesCollection}.documents`,
        (response: any) => {
          if (!response.events.some((e: string) => e.includes(".create")))
            return;
          const payload = response.payload as ChatMessage;
          // El payload trae `chat` como objeto autopopulado o string (depth 1).
          if (getMessageChatId(payload) !== chatId) return;
          setMessages((prev) =>
            prev.some((m) => m.$id === payload.$id) ? prev : [...prev, payload],
          );
          // Si llega un mensaje y aún estábamos en pending, asumimos que la
          // empresa ha aceptado (es la única forma de que llegue mensaje en
          // pending). Resincronizamos status localmente.
          setStatus((prev) => (prev === "pending" ? "accepted" : prev));
        },
      );

      unsubChat = client.subscribe(
        `databases.${databaseId}.collections.${chatsCollection}.documents.${chatId}`,
        (response: any) => {
          if (!response.events.some((e: string) => e.includes(".update")))
            return;
          const next = (response.payload as any)?.status;
          if (
            next === "pending" ||
            next === "accepted" ||
            next === "rejected"
          ) {
            setStatus(next);
          }
        },
      );
    }

    setup();

    return () => {
      cancelled = true;
      if (unsubMessages) unsubMessages();
      if (unsubChat) unsubChat();
    };
  }, [
    chatId,
    databaseId,
    messagesCollection,
    chatsCollection,
    endpoint,
    projectId,
  ]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const content = draft.trim();
    if (!content || sending || !canSend) return;

    setSending(true);
    setSendError(null);
    setDraft("");

    try {
      const res = await fetch(`/api/chats/${chatId}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setSendError(data.error ?? "No se pudo enviar el mensaje");
        setDraft(content);
        return;
      }

      const data = (await res.json()) as {
        message: ChatMessage;
        chatStatus: ChatProps["initialStatus"];
      };
      setMessages((prev) =>
        prev.some((m) => m.$id === data.message.$id)
          ? prev
          : [...prev, data.message],
      );
      if (data.chatStatus) setStatus(data.chatStatus);
    } catch {
      setSendError("Sin conexión");
      setDraft(content);
    } finally {
      setSending(false);
    }
  }

  function renderHeader() {
    return (
      <header className="chat-bar">
        <a
          href="/perfil/chats"
          className="chat-bar-close"
          aria-label="Cerrar conversación"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path
              d="M11 4L6 9l5 5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
        <div className="chat-bar-identity">
          <div className="chat-bar-avatar">
            {peerAvatar ? (
              <img src={peerAvatar} alt={peerName} />
            ) : (
              <span>{getInitials(peerName)}</span>
            )}
          </div>
          <div className="chat-bar-name">{peerName}</div>
        </div>
        {peerLink && (
          <a
            href={peerLink}
            className="chat-bar-info"
            aria-label="Ver ficha de empresa"
            title="Ver ficha de empresa"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle
                cx="8"
                cy="8"
                r="6.5"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path
                d="M8 7v4M8 5v.01"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </a>
        )}
      </header>
    );
  }

  function renderPendingState() {
    if (isBuyer) {
      return (
        <div className="pending-state">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <circle
              cx="18"
              cy="18"
              r="15"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="3 4"
            />
            <path
              d="M18 11v7l4 3"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p className="pending-title">Esperando confirmación</p>
          <p className="pending-sub">
            Hemos avisado a {peerName}. Cuando acepten el contacto podrás
            empezar la conversación aquí.
          </p>
        </div>
      );
    }
    return (
      <div className="pending-state">
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <path
            d="M6 7h24a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H12l-7 6V9a2 2 0 0 1 2-2z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        <p className="pending-title">Solicitud de contacto recibida</p>
        <p className="pending-sub">
          {peerName} quiere hablar contigo. Escribe un mensaje para iniciar la
          conversación.
        </p>
      </div>
    );
  }

  return (
    <div className="chat-window">
      {renderHeader()}

      <div className="messages-area" ref={messagesAreaRef}>
        {showPendingState ? (
          renderPendingState()
        ) : messages.length === 0 ? (
          <div className="no-messages">
            <p>Empieza la conversación con {peerName}</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.senderId === userId;
            return (
              <div
                key={msg.$id}
                className={`message ${isOwn ? "own" : "other"}`}
              >
                {!isOwn && (
                  <div className="msg-peer-row">
                    <div className="msg-avatar">
                      {peerAvatar ? (
                        <img src={peerAvatar} alt={peerName} />
                      ) : (
                        <span>{getInitials(peerName)}</span>
                      )}
                    </div>
                    <span className="msg-sender">
                      {msg.senderName ?? peerName}
                    </span>
                  </div>
                )}
                <div className="msg-bubble">
                  <p className="msg-content">{msg.content}</p>
                  <span className="msg-time">{formatTime(msg.$createdAt)}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {canSend && (
        <>
          {sendError && <div className="send-error">{sendError}</div>}
          <form className="message-form" onSubmit={handleSend}>
            <input
              type="text"
              className="input message-input"
              placeholder={
                isPending
                  ? `Escribe para aceptar y empezar a hablar con ${peerName}…`
                  : `Escribe un mensaje a ${peerName}…`
              }
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={sending}
              autoComplete="off"
              maxLength={2000}
            />
            <button
              type="submit"
              className="btn btn-primary send-btn"
              disabled={sending || !draft.trim()}
              aria-label="Enviar mensaje"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M14 8H2M14 8l-5-5M14 8l-5 5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </form>
        </>
      )}
    </div>
  );
}
