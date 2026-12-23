import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { ToastRecord } from "./toastStore";

interface Announcement {
  key: number;
  text: ReactNode;
  assertive: boolean;
}

/** A live region is there this long before its words, or some screen readers miss them. */
const regionFirstMs = 100;
/** Read by then; kept no longer, so browsing the page doesn't meet the message twice. */
const clearMs = 5000;

/** The page, or the open modal while the page behind it is inert (nothing there is announced). */
function liveHost(): HTMLElement {
  const pageInert = Array.from(document.body.children).some((node) => node.hasAttribute("inert"));
  if (!pageInert) return document.body;
  const modals = Array.from(document.querySelectorAll<HTMLElement>('[aria-modal="true"]'));
  return modals.reverse().find((modal) => modal.closest("[inert]") == null) ?? document.body;
}

/**
 * Reads messages out apart from the toast on screen, which may be waiting for a place to show, or moving
 * between places: once each, at once for a failure (`alert`), politely otherwise.
 */
export function ToastAnnouncer({ records }: { records: ToastRecord[] }) {
  const [host, setHost] = useState<HTMLElement>(() => document.body);
  const hostRef = useRef(host);
  const [messages, setMessages] = useState<Announcement[]>([]);
  const lastRevision = useRef(0);
  /** The newest one whose words were put in the region. */
  const lastRead = useRef(0);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const running = timers.current;
    const later = (run: () => void, ms: number) => {
      const timer = setTimeout(() => {
        running.delete(timer);
        run();
      }, ms);
      running.add(timer);
    };
    // Words read out in the old place don't come along: they would be read out again.
    const moveHost = () => {
      const next = liveHost();
      if (next === hostRef.current) return;
      hostRef.current = next;
      setMessages([]);
      setHost(next);
    };
    const fresh = records.filter((record) => record.revision > lastRevision.current);
    if (fresh.length === 0) return;
    lastRevision.current = Math.max(...fresh.map((record) => record.revision));
    const added = fresh.map((record): Announcement => ({
      key: record.revision,
      assertive: record.tone === "error",
      text: record.announcement ?? (
        <>
          {record.title}
          {record.description != null ? <> {record.description}</> : null}
        </>
      ),
    }));
    const keys = new Set(added.map((message) => message.key));
    // Twice: the modal that is open now may be closing in this same moment.
    later(moveHost, 0);
    const newest = lastRevision.current;
    later(() => {
      moveHost();
      lastRead.current = newest;
      setMessages((current) => [...current, ...added]);
    }, regionFirstMs);
    later(() => setMessages((current) => current.filter((message) => !keys.has(message.key))), clearMs);
  }, [records]);

  useEffect(() => {
    const running = timers.current;
    return () => {
      running.forEach((timer) => clearTimeout(timer));
      running.clear();
      // React StrictMode runs the effects a second time: what was not read out yet starts again there.
      lastRevision.current = lastRead.current;
    };
  }, []);

  const read = (assertive: boolean) =>
    messages.filter((message) => message.assertive === assertive).map((message) => <p key={message.key}>{message.text}</p>);

  return createPortal(
    <div className="sr-only" data-toast-announcer="">
      <div aria-live="polite">{read(false)}</div>
      <div role="alert" aria-atomic="false">
        {read(true)}
      </div>
    </div>,
    host,
  );
}
