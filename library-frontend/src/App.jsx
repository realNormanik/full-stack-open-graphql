import { useState } from "react";
import { useApolloClient, useSubscription } from "@apollo/client/react";

import Authors from "./components/Authors";
import Books from "./components/Books";
import NewBook from "./components/NewBook";
import Recommend from "./components/Recommend";
import LoginForm from "./components/LoginForm";
import Footer from "./components/Footer";

import { BOOK_ADDED } from "./queries";
import { addBookToCache } from "./cache";

const App = () => {
  const [page, setPage] = useState("authors");
  const [token, setToken] = useState(
    localStorage.getItem("library-user-token"),
  );
  const client = useApolloClient();

  useSubscription(BOOK_ADDED, {
    onData: ({ client, data }) => {
      const book = data.data.bookAdded;
      addBookToCache(client.cache, book);
      window.alert(`New book added: ${book.title} by ${book.author.name}`);
    },
  });

  const logout = () => {
    setToken(null);
    localStorage.clear();
    client.resetStore();
    setPage("authors");
  };

  const current = (name) => (page === name ? "page" : undefined);

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">
            <span className="brand-mark" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </span>
            Library
          </span>

          <nav className="nav" aria-label="main">
            <button
              className="nav-link"
              aria-current={current("authors")}
              onClick={() => setPage("authors")}
            >
              Authors
            </button>

            <button
              className="nav-link"
              aria-current={current("books")}
              onClick={() => setPage("books")}
            >
              Books
            </button>

            {token && (
              <>
                <button
                  className="nav-link"
                  aria-current={current("add")}
                  onClick={() => setPage("add")}
                >
                  Add book
                </button>

                <button
                  className="nav-link"
                  aria-current={current("recommend")}
                  onClick={() => setPage("recommend")}
                >
                  Recommend
                </button>
              </>
            )}
          </nav>

          <div className="session">
            <span className="session-state" data-active={Boolean(token)}>
              {token ? "Signed in" : "Guest"}
            </span>

            {token ? (
              <button className="btn btn-secondary" onClick={logout}>
                Logout
              </button>
            ) : (
              <button
                className="btn btn-primary"
                onClick={() => setPage("login")}
              >
                Login
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="page">
        <Authors show={page === "authors"} token={token} />

        <Books show={page === "books"} />

        <NewBook show={page === "add"} />

        <Recommend show={page === "recommend"} token={token} />

        <LoginForm
          show={page === "login"}
          setToken={setToken}
          setPage={setPage}
        />
      </main>

      <Footer />
    </div>
  );
};

export default App;
