import { EventEmitter } from "node:events";

export interface ZenithRealtimeEvent {
  type:
    | "feedback_created"
    | "feedback_updated"
    | "response_added"
    | "issue_created"
    | "issue_updated"
    | "announcement_published"
    | "auth_event"
    | "companion_message";
  timestamp: string;
  summary: string;
}

declare global {
  var _zenithBus: EventEmitter | undefined;
}

const bus = global._zenithBus ?? new EventEmitter();
bus.setMaxListeners(100);
if (!global._zenithBus) {
  global._zenithBus = bus;
}

export function emitZenithEvent(event: Omit<ZenithRealtimeEvent, "timestamp">) {
  bus.emit("zenith_event", {
    ...event,
    timestamp: new Date().toISOString(),
  } satisfies ZenithRealtimeEvent);
}

export function subscribeZenithEvents(
  listener: (event: ZenithRealtimeEvent) => void
): () => void {
  bus.on("zenith_event", listener);
  return () => {
    bus.off("zenith_event", listener);
  };
}
