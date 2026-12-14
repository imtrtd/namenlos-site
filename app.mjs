/**
 * cPanel "Setup Node.js App" (Passenger) starts this file — set it as the
 * application startup file. It boots the Nitro Node server, which serves the
 * built site and every route from `.output/`; see DEPLOY-HOSTING-UA.md.
 */
import "./.output/server/index.mjs";
