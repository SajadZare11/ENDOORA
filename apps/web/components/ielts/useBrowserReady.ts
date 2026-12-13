"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const browser = () => true;
const server = () => false;

// Keep the initial HTML consistent until browser-only practice records can be read.
export function useBrowserReady() {
  return useSyncExternalStore(subscribe, browser, server);
}
