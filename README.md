# Merrypost

Run `npm start` with Node.js 24 or newer and visit http://localhost:3000. No package installation is needed. Run `node test.js` for an isolated smoke test with an in-memory database.

Create a tree, save the private code and send the invitation link to friends. The browser remembers the last code on this device. Anyone with the code has owner access. Visitors can see sender names. Only the owner can read messages, starting December 25 at 00:00 UTC. Trees created after Christmas Day unlock the following Christmas.

## Hosting

Localhost links only work on the same computer. For remote sharing, run the Node server on an HTTPS host with persistent disk storage. Set PORT to the host's assigned port and DB_FILE to a writable path on that disk. The default file is trees.db. Back it up and keep it private. Messages are stored as plain text in SQLite. Serve the app through the Node process so the database stays outside the public directory.

Each tree accepts 300 gifts and displays the five newest packages in the illustration. The owner can view the full list under View gifts. For public use, configure request rate limits at the hosting layer.

The public directory includes the licenses for Caveat, Fraunces and Nunito.
