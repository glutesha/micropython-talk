// @ts-check
import { defineConfig } from "astro/config";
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

    adapter: node({
        mode: "standalone",
    }),
});
