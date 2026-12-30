"use client";

import { createContext } from "react";

// Only authenticated Persian learner landing pages opt out of public navigation.
export const StudentSurface = createContext(false);
