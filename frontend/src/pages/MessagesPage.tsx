import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import {
    getChatHistory,
    getConversations,
    sendMessage,
    type ConversationDto,
    type MessageDto,
} from '../features/messages/services/messageApi';
import { getPropertyById } from '../features/properties/services/propertyApi';
import { userApi } from '../features/user/services/userApi';
import { getJwtToken } from '../lib/authToken';
import styles from './MessagesPage.module.css';

type ChatRouteState = {
    propertyTitle?: string;
    withUserName?: string;
};

export default function MessagesPage() {
    const { propertyId, withUserId } = useParams();
    const location = useLocation();
    const routeState = location.state as ChatRouteState | null;
    const selectedPropertyId = Number(propertyId);
    const selectedUserId = Number(withUserId);
    const isChatView = Number.isFinite(selectedPropertyId) && Number.isFinite(selectedUserId);

    if (!getJwtToken()) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    return (
        <div className="page-shell">
            <Header variant="app" />
            {isChatView ? (
                <ChatView
                    propertyId={selectedPropertyId}
                    withUserId={selectedUserId}
                    initialPropertyTitle={routeState?.propertyTitle}
                    initialWithUserName={routeState?.withUserName}
                />
            ) : (
                <ConversationList />
            )}
            <Footer />
        </div>
    );
}

function ConversationList() {
    const [conversations, setConversations] = useState<ConversationDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;

        async function loadConversations() {
            try {
                const loadedConversations = await getConversations();

                if (isMounted) {
                    setConversations(loadedConversations);
                    setError(null);
                }
            } catch {
                if (isMounted) {
                    setError('Nie udało się pobrać wiadomości.');
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        }

        void loadConversations();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <main className={styles.messages}>
            <section className={styles.header}>
                <h1>Wiadomości</h1>
                <p>Twoje rozmowy z gospodarzami dotyczące ofert.</p>
            </section>

            {isLoading ? <p className={styles.statusMessage}>Ładowanie wiadomości...</p> : null}
            {error ? <p className={styles.errorMessage}>{error}</p> : null}
            {!isLoading && !error && conversations.length === 0 ? (
                <p className={styles.statusMessage}>Brak wiadomości</p>
            ) : null}

            {!isLoading && !error && conversations.length > 0 ? (
                <section className={styles.list} aria-label="Lista chatów">
                    {conversations.map((conversation) => (
                        <Link
                            className={styles.conversationLink}
                            to={`/messages/property/${conversation.propertyId}/chat/${conversation.withUserId}`}
                            state={{
                                propertyTitle: conversation.propertyTitle,
                                withUserName: conversation.withUserName,
                            }}
                            key={`${conversation.propertyId}-${conversation.withUserId}`}
                        >
                            <article className={styles.conversation}>
                                <div>
                                    <div className={styles.conversationHeader}>
                                        <h2>{conversation.withUserName}</h2>
                                        <span>Gospodarz</span>
                                    </div>
                                    <p className={styles.propertyTitle}>{conversation.propertyTitle}</p>
                                    <p className={styles.lastMessage}>{conversation.lastMessageContent}</p>
                                </div>
                                <time className={styles.date} dateTime={conversation.lastMessageAt}>
                                    {formatConversationDate(conversation.lastMessageAt)}
                                </time>
                            </article>
                        </Link>
                    ))}
                </section>
            ) : null}
        </main>
    );
}

type ChatViewProps = {
    propertyId: number;
    withUserId: number;
    initialPropertyTitle?: string;
    initialWithUserName?: string;
};

function ChatView({ propertyId, withUserId, initialPropertyTitle, initialWithUserName }: ChatViewProps) {
    const [messages, setMessages] = useState<MessageDto[]>([]);
    const [currentUserId, setCurrentUserId] = useState<number | null>(null);
    const [propertyTitle, setPropertyTitle] = useState(initialPropertyTitle ?? `Ogłoszenie #${propertyId}`);
    const [withUserName, setWithUserName] = useState(initialWithUserName ?? 'Gospodarz');
    const [draft, setDraft] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sendError, setSendError] = useState<string | null>(null);

    const trimmedDraft = useMemo(() => draft.trim(), [draft]);

    useEffect(() => {
        let isMounted = true;

        async function loadChat() {
            try {
                setIsLoading(true);
                setError(null);

                const [loadedMessages, currentUser, property] = await Promise.all([
                    getChatHistory(propertyId, withUserId),
                    userApi.getCurrentUser(),
                    getPropertyById(propertyId).catch(() => null),
                ]);

                if (isMounted) {
                    setMessages(loadedMessages);
                    setCurrentUserId(currentUser.id);

                    if (property) {
                        setPropertyTitle(property.title);
                        setWithUserName(property.hostName ?? initialWithUserName ?? 'Gospodarz');
                    }
                }
            } catch {
                if (isMounted) {
                    setError('Nie udało się pobrać konwersacji.');
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        }

        void loadChat();

        return () => {
            isMounted = false;
        };
    }, [initialWithUserName, propertyId, withUserId]);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!trimmedDraft) {
            setSendError('Wpisz treść wiadomości.');
            return;
        }

        try {
            setIsSending(true);
            setSendError(null);

            const sentMessage = await sendMessage({
                receiverId: withUserId,
                propertyId,
                content: trimmedDraft,
            });

            setMessages((currentMessages) => [...currentMessages, sentMessage]);
            setDraft('');
        } catch {
            setSendError('Nie udało się wysłać wiadomości.');
        } finally {
            setIsSending(false);
        }
    }

    return (
        <main className={styles.messages}>
            <section className={styles.chatHeader}>
                <Link className={styles.backLink} to="/messages">
                    Wróć do wiadomości
                </Link>
                <h1>{withUserName}</h1>
                <p>{propertyTitle}</p>
            </section>

            {isLoading ? <p className={styles.statusMessage}>Ładowanie konwersacji...</p> : null}
            {error ? <p className={styles.errorMessage}>{error}</p> : null}

            {!isLoading && !error ? (
                <section className={styles.chatPanel} aria-label={`Konwersacja z ${withUserName}`}>
                    {messages.length === 0 ? (
                        <p className={styles.emptyChat}>Nie ma jeszcze wiadomości w tej konwersacji.</p>
                    ) : (
                        <div className={styles.messageList}>
                            {messages.map((message) => {
                                const isMine = message.senderId === currentUserId;

                                return (
                                    <article
                                        className={`${styles.messageBubble} ${isMine ? styles.myMessage : styles.theirMessage}`}
                                        key={message.id}
                                    >
                                        <p>{message.content}</p>
                                        <time dateTime={message.sentAt}>{formatConversationDate(message.sentAt)}</time>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    <form className={styles.messageForm} onSubmit={handleSubmit}>
                        <label>
                            <textarea
                                value={draft}
                                onChange={(event) => setDraft(event.target.value)}
                                maxLength={1000}
                                placeholder="Napisz wiadomość do gospodarza..."
                            />
                        </label>
                        {sendError ? <p className={styles.errorMessage}>{sendError}</p> : null}
                        <button type="submit" disabled={isSending || !trimmedDraft}>
                            {isSending ? 'Wysyłanie...' : 'Wyślij'}
                        </button>
                    </form>
                </section>
            ) : null}
        </main>
    );
}

function formatConversationDate(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '';
    }

    return new Intl.DateTimeFormat('pl-PL', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}
