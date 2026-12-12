"use client";

import { useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

export function Providers({ children }: { children: ReactNode }) {

    //enduku vaadam? Component re-render ayina prathi sari kotha QueryClient create avvakunda, okka sari matrame create ayyi cache data poyipokunda undadaniki useState lo pedatam.
    //Oka sari fetch chesina data ni 30 seconds varaku "fresh" ga consider chestundi. Aa 30 seconds lo user vere page ki velli malli venakki vachina, kotha API call cheyakunda cache lo unna data ne instant ga chupistundi.
    const [queryClient] = useState(
        new QueryClient({
            defaultOptions: {
                queries: {
                    staleTime: 30_000, // Oka sari fetch chesina data ni 30 seconds varaku "fresh" ga consider chestundi. Aa 30 seconds lo user vere page ki velli malli venakki vachina, kotha API call cheyakunda cache lo unna data ne instant ga chupistundi.
                    refetchOnWindowFocus: false
                }
            }
        })
    );
    return <QueryClientProvider client={queryClient} >{children}</QueryClientProvider>
}