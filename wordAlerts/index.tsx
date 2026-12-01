import "./styles.css";

import * as DataStore from "@api/DataStore";
import { showNotification } from "@api/Notifications";
import { addServerListElement, removeServerListElement, ServerListRenderPosition } from "@api/ServerList";
import { definePluginSettings } from "@api/Settings";
import ErrorBoundary from "@components/ErrorBoundary";
import definePlugin, { OptionType } from "@utils/types";
import { RenderModalProps } from "@vencord/discord-types";
import {
    ChannelStore, GuildStore, Modal, NavigationRouter, openModal, RelationshipStore, SelectedChannelStore,
    Tooltip, useEffect, useReducer, useState, UserStore
} from "@webpack/common";

import { findWords, Hit, parseWords } from "./match";

const STORE_KEY = "WordAlerts_v1";
const MAX_ALERTS = 300;

const settings = definePluginSettings({
    words: {
        type: OptionType.STRING,
        description: "Palabras que quieres vigilar, separadas por comas",
        default: "",
        multiline: true
    },
    wholeWord: {
        type: OptionType.BOOLEAN,
        description: "Solo palabras completas (\"sol\" no avisa con \"soldado\")",
        default: true
    },
    includeBots: {
        type: OptionType.BOOLEAN,
        description: "Avisar también de mensajes de bots",
        default: true
    },
    popup: {
        type: OptionType.BOOLEAN,
        description: "Mostrar un aviso en pantalla (si no, solo se guarda en la lista)",
        default: true
    }
});

interface Alert {
    id: string;
    channelId: string;
    guildId: string | null;
    authorId: string;
    authorName: string;
    avatar: string;
    content: string;
    hits: Hit[];
    t: number;
    edited?: boolean;
}

let alerts: Alert[] = [];
let unseen = 0;
let saveTimer: ReturnType<typeof setTimeout> | undefined;
const alerted = new Set<string>();

const listeners = new Set<() => void>();
const emit = () => listeners.forEach(f => f());

function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => DataStore.set(STORE_KEY, { alerts, unseen }), 1500);
}

function useAlerts() {
    const [, force] = useReducer((x: number) => x + 1, 0);
    useEffect(() => {
        listeners.add(force);
        return () => void listeners.delete(force);
    }, []);
    return alerts;
}

const words = () => parseWords(settings.store.words);

function placeOf(channelId: string, guildId: string | null) {
    const channel = ChannelStore.getChannel(channelId);
    if (!guildId) {
        if (!channel) return "Mensaje directo";
        return channel.name ? `Grupo · ${channel.name}` : "Mensaje directo";
    }
    const guild = GuildStore.getGuild(guildId);
    return `${guild?.name ?? "Servidor"} › #${channel?.name ?? "canal"}`;
}

function jump(a: Alert) {
    NavigationRouter.transitionTo(`/channels/${a.guildId ?? "@me"}/${a.channelId}/${a.id}`);
}

function avatarOf(author: any) {
    return author.avatar
        ? `https://cdn.discordapp.com/avatars/${author.id}/${author.avatar}.png?size=64`
        : "https://cdn.discordapp.com/embed/avatars/0.png";
}

function check(message: any, guildId: string | null, edited: boolean) {
    const author = message?.author;
    if (!author || !message.content || !message.id || alerted.has(message.id)) return;
    if (author.id === UserStore.getCurrentUser()?.id) return;
    if (author.bot && !settings.store.includeBots) return;

    // A propósito no se mira si la persona está bloqueada o ignorada, ni si el canal o servidor está silenciado.
    const hits = findWords(message.content, words(), settings.store.wholeWord);
    if (!hits.length) return;

    alerted.add(message.id);
    const gid = guildId ?? message.guild_id ?? ChannelStore.getChannel(message.channel_id)?.guild_id ?? null;
    const alert: Alert = {
        id: message.id,
        channelId: message.channel_id,
        guildId: gid,
        authorId: author.id,
        authorName: message.member?.nick ?? author.global_name ?? author.globalName ?? author.username,
        avatar: avatarOf(author),
        content: message.content,
        hits,
        t: Date.now(),
        edited
    };

    alerts.unshift(alert);
    if (alerts.length > MAX_ALERTS) alerts.length = MAX_ALERTS;
    unseen++;
    save();
    emit();

    const lookingAtIt = SelectedChannelStore.getChannelId() === alert.channelId && document.hasFocus();
    if (settings.store.popup && !lookingAtIt) {
        const blocked = RelationshipStore.isBlocked(author.id) ? " (bloqueado)" : "";
        const found = [...new Set(hits.map(h => h.word))].join(", ");
        showNotification({
            title: `«${found}» · ${alert.authorName}${blocked}`,
            body: `${placeOf(alert.channelId, alert.guildId)}: ${alert.content.slice(0, 180)}`,
            icon: alert.avatar,
            onClick: () => jump(alert)
        });
    }
}

// ---------- Ventana ----------

function Highlighted({ text, hits }: { text: string; hits: Hit[]; }) {
    const parts: React.ReactNode[] = [];
    let pos = 0;
    for (const h of hits) {
        if (h.start < pos) continue;
        parts.push(text.slice(pos, h.start));
        parts.push(<mark key={h.start} className="vc-wordalerts-mark">{text.slice(h.start, h.end)}</mark>);
        pos = h.end;
    }
    parts.push(text.slice(pos));
    return <>{parts}</>;
}

const fmt = (t: number) => {
    const d = new Date(t);
    const today = new Date().toDateString() === d.toDateString();
    return today
        ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : d.toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

function WordEditor() {
    const [list, setList] = useState(words());
    const [text, setText] = useState("");

    const update = (next: string[]) => {
        settings.store.words = next.join(", ");
        setList(next);
    };
    const add = () => {
        const extra = parseWords(text).filter(w => !list.includes(w));
        if (extra.length) update([...list, ...extra]);
        setText("");
    };

    return (
        <div className="vc-wordalerts-editor">
            <div className="vc-wordalerts-chips">
                {list.length === 0 && <span className="vc-wordalerts-hint">Aún no vigilas ninguna palabra.</span>}
                {list.map(w => (
                    <span key={w} className="vc-wordalerts-chip">
                        {w}
                        <button aria-label={`Quitar ${w}`} onClick={() => update(list.filter(x => x !== w))}>×</button>
                    </span>
                ))}
            </div>
            <div className="vc-wordalerts-add">
                <input
                    className="vc-wordalerts-input"
                    placeholder="Añadir palabra (Enter)…"
                    value={text}
                    onChange={e => setText(e.currentTarget.value)}
                    onKeyDown={e => { if (e.key === "Enter") add(); }}
                />
                <button className="vc-wordalerts-btn" onClick={add}>Añadir</button>
            </div>
        </div>
    );
}

function AlertsModal({ modalProps }: { modalProps: RenderModalProps; }) {
    const list = useAlerts();

    return (
        <Modal
            {...modalProps}
            size="md"
            title="Alertas de palabras"
            subtitle="En todos tus servidores y mensajes directos, aunque estén silenciados o la persona esté bloqueada"
            input={<WordEditor />}
            actions={list.length ? [{
                text: "Vaciar lista",
                variant: "secondary",
                onClick: () => { alerts = []; unseen = 0; save(); emit(); }
            }] : undefined}
        >
            <div className="vc-wordalerts-list">
                {list.length === 0 && <div className="vc-wordalerts-empty">Todavía nadie ha escrito tus palabras.</div>}
                {list.map(a => {
                    const blocked = RelationshipStore.isBlocked(a.authorId);
                    return (
                        <div key={a.id} className="vc-wordalerts-row" onClick={() => { jump(a); modalProps.onClose(); }}>
                            <img className="vc-wordalerts-avatar" src={a.avatar} alt="" />
                            <div className="vc-wordalerts-info">
                                <div className="vc-wordalerts-top">
                                    <span className="vc-wordalerts-name">{a.authorName}</span>
                                    {blocked && <span className="vc-wordalerts-blocked">bloqueado</span>}
                                    {a.edited && <span className="vc-wordalerts-edited">editado</span>}
                                    <span className="vc-wordalerts-time">{fmt(a.t)}</span>
                                </div>
                                <div className="vc-wordalerts-place">{placeOf(a.channelId, a.guildId)}</div>
                                <div className="vc-wordalerts-content"><Highlighted text={a.content} hits={a.hits} /></div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </Modal>
    );
}

let isOpen = false;
function openAlerts() {
    if (isOpen) return;
    isOpen = true;
    unseen = 0;
    save();
    emit();
    openModal(
        props => <ErrorBoundary><AlertsModal modalProps={props} /></ErrorBoundary>,
        { onCloseCallback: () => { isOpen = false; } }
    );
}

function AlertsButton() {
    useAlerts();
    return (
        <Tooltip text="Alertas de palabras" position="right">
            {props => (
                <div className="vc-wordalerts-btn-wrap">
                    <div {...props} className="vc-wordalerts-bell" onClick={openAlerts} role="button" aria-label="Alertas de palabras">
                        <svg viewBox="0 0 24 24" width="22" height="22">
                            <path fill="currentColor" d="M12 2a6 6 0 0 0-6 6v3.6l-1.7 3A1 1 0 0 0 5.2 16h13.6a1 1 0 0 0 .9-1.4L18 11.6V8a6 6 0 0 0-6-6Zm-2.8 16a3 3 0 0 0 5.6 0H9.2Z" />
                        </svg>
                        {unseen > 0 && <span className="vc-wordalerts-badge">{unseen > 99 ? "99+" : unseen}</span>}
                    </div>
                </div>
            )}
        </Tooltip>
    );
}

export default definePlugin({
    name: "WordAlerts",
    description: "Te avisa cuando alguien escribe las palabras que elijas, en cualquier servidor o MD, aunque esté silenciado o la persona esté bloqueada.",
    authors: [{ name: "cancercocaine", id: 1425095870399123662n }],
    dependencies: ["ServerListAPI"],
    settings,

    renderButton: ErrorBoundary.wrap(AlertsButton, { noop: true }),

    flux: {
        MESSAGE_CREATE({ message, guildId, optimistic }: any) {
            if (optimistic) return;
            check(message, guildId ?? null, false);
        },
        MESSAGE_UPDATE({ message, guildId }: any) {
            check(message, guildId ?? null, true);
        }
    },

    async start() {
        const saved = await DataStore.get(STORE_KEY);
        alerts = saved?.alerts ?? [];
        unseen = saved?.unseen ?? 0;
        alerts.forEach(a => alerted.add(a.id));
        addServerListElement(ServerListRenderPosition.Above, this.renderButton);
        emit();
    },

    stop() {
        removeServerListElement(ServerListRenderPosition.Above, this.renderButton);
        clearTimeout(saveTimer);
        DataStore.set(STORE_KEY, { alerts, unseen });
    }
});
