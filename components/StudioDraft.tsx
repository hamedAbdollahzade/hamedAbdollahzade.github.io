"use client";

import {createContext, useContext, useState, type ReactNode} from "react";
import type {StudioSelection} from "@/data/projectStudio";

const StudioDraftContext = createContext<{
    draft: StudioSelection | null;
    setDraft: (draft: StudioSelection | null) => void;
} | null>(null);

export function StudioDraftProvider({children}: {children: ReactNode}) {
    const [draft, setDraft] = useState<StudioSelection | null>(null);
    return <StudioDraftContext.Provider value={{draft, setDraft}}>{children}</StudioDraftContext.Provider>;
}

export function useStudioDraft() {
    return useContext(StudioDraftContext);
}
