import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
} from "@apollo/client";
import { SetContextLink } from "@apollo/client/link/context";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { getMainDefinition } from "@apollo/client/utilities";
import { createClient } from "graphql-ws";
import { ApolloProvider } from "@apollo/client/react";

import "./index.css";
import App from "./App.jsx";

const GRAPHQL_HTTP_URL = import.meta.env.VITE_GRAPHQL_HTTP_URL ?? "http://localhost:4000";

const GRAPHQL_WS_URL = import.meta.env.VITE_GRAPHQL_WS_URL ?? "ws://localhost:4000";

const authLink = new SetContextLink((prevContext) => {
  const token = localStorage.getItem("library-user-token");

  return {
    headers: {
      ...prevContext.headers,
      authorization: token ? `Bearer ${token}` : null,
    },
  };
});

const httpLink = new HttpLink({ uri: GRAPHQL_HTTP_URL });

const wsLink = new GraphQLWsLink(createClient({ url: GRAPHQL_WS_URL }));

// subscriptions go through the WebSocket link, everything else over HTTP
const splitLink = ApolloLink.split(
  ({ query }) => {
    const definition = getMainDefinition(query);

    return (
      definition.kind === "OperationDefinition" &&
      definition.operation === "subscription"
    );
  },
  wsLink,
  authLink.concat(httpLink),
);

const client = new ApolloClient({
  link: splitLink,
  cache: new InMemoryCache(),
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ApolloProvider client={client}>
      <App />
    </ApolloProvider>
  </StrictMode>,
);
