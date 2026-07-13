import node from "@astrojs/node";
import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import emdash, { local } from "emdash/astro";
import { sqlite } from "emdash/db";

export default defineConfig({
	server: { port: 4322 },
	output: "server",
	adapter: node({
		mode: "standalone",
	}),
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	integrations: [
		react(),
		emdash({
			database: sqlite({ url: "file:./data.db" }),
			storage: local({
				directory: "./uploads",
				baseUrl: "/_emdash/api/media/file",
			}),
			plugins: [{
				id: "marketing-blocks",
				version: "0.1.0",
				entrypoint: new URL("./src/plugins/marketing-blocks/index.ts", import.meta.url).href,
			}],
			marketplace: "https://marketplace.emdashcms.com",
			sandboxRunner: "@emdash-cms/sandbox-workerd/sandbox",
		}),
	],
	devToolbar: { enabled: false },
});
