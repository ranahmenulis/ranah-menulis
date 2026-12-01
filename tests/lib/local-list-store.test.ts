import { afterEach, describe, expect, it } from "vitest";
import { createLocalListStore } from "@/lib/local-list-store";

const isString = (value: unknown): value is string => typeof value === "string";

afterEach(() => localStorage.clear());

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

describe("createLocalListStore settled flag", () => {
  it("is settled from the start when there is no server copy", () => {
    const store = createLocalListStore("t.none", isString);
    expect(store.isSettled()).toBe(true);
  });

  it("stays unsettled while the server copy loads, then settles with the server list", async () => {
    const load = deferred<readonly string[] | null>();
    const store = createLocalListStore("t.remote", isString, ["seed"], {
      load: () => load.promise,
      save: async () => undefined,
    });
    const loading = store.refresh();
    expect(store.isSettled()).toBe(false);
    expect(store.read()).toEqual(["seed"]);
    load.resolve(["server"]);
    await loading;
    expect(store.isSettled()).toBe(true);
    expect(store.read()).toEqual(["server"]);
  });

  it("settles when there is no session", async () => {
    const store = createLocalListStore("t.guest", isString, [], {
      load: async () => null,
      save: async () => undefined,
    });
    await store.refresh();
    expect(store.isSettled()).toBe(true);
  });

  it("settles when the server load fails", async () => {
    const store = createLocalListStore("t.fail", isString, [], {
      load: () => Promise.reject(new Error("offline")),
      save: async () => undefined,
    });
    await store.refresh();
    expect(store.isSettled()).toBe(true);
  });
});
