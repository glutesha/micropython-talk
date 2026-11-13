// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";

import tailwindcss from "@tailwindcss/vite";

import mdx from "@astrojs/mdx";

import node from "@astrojs/node";

// https://astro.build/config
export default defineConfig({
    vite: {
        plugins: [tailwindcss()],
    },

    markdown: {
        processor: satteri({
            features: {
                smartPunctuation: false,
            },
        }),
    },

    integrations: [mdx()],

    fonts: [
        {
            provider: fontProviders.google(),
            name: "Inter",
            cssVariable: "--font-inter",
            weights: ["100 900"],
            styles: ["normal", "italic"],
        },
        {
            provider: fontProviders.google(),
            name: "JetBrains Mono",
            cssVariable: "--font-jetbrains-mono",
            weights: ["100 800"],
            styles: ["normal", "italic"],
            fallbacks: ["monospace"],
        },
    ],

    adapter: node({
        mode: "standalone",
    }),
});
