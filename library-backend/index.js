require("dotenv").config();
const http = require("http");
const mongoose = require("mongoose");
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { ApolloServer } = require("@apollo/server");
const { expressMiddleware } = require("@as-integrations/express5");
const { ApolloServerPluginDrainHttpServer } = require("@apollo/server/plugin/drainHttpServer");
const { makeExecutableSchema } = require("@graphql-tools/schema");
const { WebSocketServer } = require("ws");
const { useServer } = require("graphql-ws/use/ws");

const User = require("./models/user");

const typeDefs = require("./schema");
const resolvers = require("./resolvers");
const seed = require("./seed");
const createLoaders = require("./loaders");

mongoose.set("strictQuery", false);

const MONGODB_NAME = process.env.MONGODB_NAME;
const MONGODB_URI = process.env.MONGODB_URI;
const PORT = process.env.PORT || 4000;

console.log("connecting to", MONGODB_URI);

mongoose
  .connect(MONGODB_URI, { dbName: MONGODB_NAME })
  .then(async () => {
    console.log("connected to MongoDB");
    await seed();
  })
  .catch((error) => {
    console.log("error connection to MongoDB:", error.message);
  });

const start = async () => {
  const app = express();
  const httpServer = http.createServer(app);

  // WebSocket server handling GraphQL subscriptions on the same path as HTTP
  const wsServer = new WebSocketServer({
    server: httpServer,
    path: "/",
  });

  const schema = makeExecutableSchema({ typeDefs, resolvers });
  const serverCleanup = useServer(
    { schema, context: () => ({ loaders: createLoaders() }) },
    wsServer,
  );

  const server = new ApolloServer({
    schema,
    plugins: [
      // shut down the HTTP server gracefully
      ApolloServerPluginDrainHttpServer({ httpServer }),
      // shut down the WebSocket server gracefully
      {
        async serverWillStart() {
          return {
            async drainServer() {
              await serverCleanup.dispose()
            },
          }
        },
      },
    ],
  });

  await server.start();

  app.use(
    "/",
    cors(),
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }) => {
        // new loaders for every request, so their cache is never shared
        const context = { loaders: createLoaders() }

        const auth = req.headers.authorization
        if (auth && auth.startsWith("Bearer ")) {
          try {
            const decodedToken = jwt.verify(
              auth.substring(7),
              process.env.JWT_SECRET,
            );
            context.currentUser = await User.findById(decodedToken.id);
          } catch (error) {
            // invalid token: continue without a user
          };
        };
        return context;
      },
    }),
  );

  httpServer.listen(PORT, () => {
    console.log(`Server is now running on http://localhost:${PORT}`);
  });
};

start();
