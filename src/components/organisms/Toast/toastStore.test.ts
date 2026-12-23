import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getToastSnapshot,
  holdToast,
  toast,
} from "./toastStore";

afterEach(() => {
  toast.dismiss();
  vi.useRealTimers();
});

describe("toast manager", () => {
  it("adds, updates, and dismisses a notification", () => {
    const id = toast.add({
      title: "Saved",
      duration: null,
    });

    expect(getToastSnapshot()).toMatchObject([
      {
        id,
        title: "Saved",
        tone: "neutral",
        duration: null,
        dismissible: true,
      },
    ]);

    toast.update(id, { title: "Published", tone: "success" });
    expect(getToastSnapshot()[0]).toMatchObject({
      id,
      title: "Published",
      tone: "success",
    });

    toast.dismiss(id);
    expect(getToastSnapshot()).toEqual([]);
  });

  it("auto-dismisses after the supplied duration", () => {
    vi.useFakeTimers();

    toast.add({ title: "Copied", duration: 1200 });
    expect(getToastSnapshot()).toHaveLength(1);

    vi.advanceTimersByTime(1200);
    expect(getToastSnapshot()).toEqual([]);
  });

  it("replaces a toast with the same stable id", () => {
    toast.add({ id: "sync", title: "Syncing", duration: null });
    toast.add({
      id: "sync",
      title: "Synced",
      tone: "success",
      duration: null,
    });

    expect(getToastSnapshot()).toHaveLength(1);
    expect(getToastSnapshot()[0]).toMatchObject({
      id: "sync",
      title: "Synced",
      tone: "success",
    });
  });

  it("stops the time while held, and starts it again in full when the last hold lets go", () => {
    vi.useFakeTimers();
    const id = toast.add({ title: "Hidden", duration: 1000 });
    vi.advanceTimersByTime(900);
    const pointer = holdToast(id);
    const focus = holdToast(id);
    vi.advanceTimersByTime(5000);
    pointer();
    // An update doesn't start the time of a held toast.
    toast.update(id, { title: "Still hidden" });
    vi.advanceTimersByTime(5000);
    expect(getToastSnapshot()).toHaveLength(1);
    focus();
    focus();
    vi.advanceTimersByTime(999);
    expect(getToastSnapshot()).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(getToastSnapshot()).toEqual([]);
  });

  it("goes on with the time left after a move, and with the full time after a stop", () => {
    vi.useFakeTimers();
    const id = toast.add({ title: "Link copied", duration: 1000 });
    vi.advanceTimersByTime(600);
    const moved = holdToast(id, { keepTime: true });
    vi.advanceTimersByTime(5000);
    moved();
    vi.advanceTimersByTime(399);
    expect(getToastSnapshot()).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(getToastSnapshot()).toEqual([]);

    const other = toast.add({ title: "Link copied", duration: 1000 });
    vi.advanceTimersByTime(600);
    const pointer = holdToast(other);
    const move = holdToast(other, { keepTime: true });
    pointer();
    move();
    vi.advanceTimersByTime(999);
    expect(getToastSnapshot()).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(getToastSnapshot()).toEqual([]);
  });

  it("calls onClose once the toast has gone, so the next one can follow, and not on a replacement", () => {
    const closed: string[] = [];
    const next = () => {
      closed.push("first");
      toast.add({ id: "bar", title: "Next", duration: null });
    };
    toast.add({ id: "bar", title: "First", duration: null, onClose: next });
    toast.add({ id: "bar", title: "Second", duration: null, onClose: next });
    expect(closed).toEqual([]);
    toast.dismiss("bar");
    toast.dismiss("gone");
    expect(closed).toEqual(["first"]);
    expect(getToastSnapshot()).toMatchObject([{ id: "bar", title: "Next" }]);
  });

  it("counts a new message, not a new duration, as something to announce", () => {
    const id = toast.add({ title: "Saving…", tone: "loading", duration: null });
    const first = getToastSnapshot()[0]!.revision;
    toast.update(id, { duration: 3000 });
    expect(getToastSnapshot()[0]!.revision).toBe(first);
    toast.update(id, { title: "Saved", tone: "success" });
    expect(getToastSnapshot()[0]!.revision).toBeGreaterThan(first);
  });

  it("keeps a toast's own shape and place through an update, and neither is a new message", () => {
    const id = toast.add({ title: "Link copied", shape: "card", wait: false, duration: null });
    const { revision } = getToastSnapshot()[0]!;
    toast.update(id, { duration: 3000 });
    toast.update(id, { shape: "pill" });
    expect(getToastSnapshot()[0]).toMatchObject({ shape: "pill", wait: false, revision });
  });

  it("keeps the place of the action through an update, and it is no new message", () => {
    const id = toast.add({ title: "Not saved", actionPlacement: "below", duration: null });
    const { revision } = getToastSnapshot()[0]!;
    toast.update(id, { duration: 3000 });
    expect(getToastSnapshot()[0]).toMatchObject({ actionPlacement: "below", revision });
    toast.update(id, { actionPlacement: "beside" });
    expect(getToastSnapshot()[0]).toMatchObject({ actionPlacement: "beside", revision });
  });
});
