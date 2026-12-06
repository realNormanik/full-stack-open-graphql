# Full Stack Open - GraphQL - Library Frontend

This project is the "Library Frontend" application from the [Full Stack Open](https://courses.mooc.fi/org/uh-cs/courses/full-stack-open-graphql) course, part 8 (GraphQL). The application is a React client for the GraphQL library backend: it shows all authors and books, lets signed-in users add books and set the birth year of authors, filters books by genre, recommends books based on the favourite genre of the user and shows notifications about new books in real time. The frontend is built with React + Vite and [Apollo Client](https://www.apollographql.com/docs/react/) is used for queries, mutations, the cache and subscriptions.

## 🗂️ Project Structure

The repository follows the layout required by the course (the backend in `library-backend`, the frontend in `library-frontend` and the folders with automated tests), and the Library Frontend application itself lives inside the `library-frontend` folder:

```
library-frontend/
├── public/
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── Authors.jsx
│   │   ├── Books.jsx
│   │   ├── Footer.jsx
│   │   ├── LoginForm.jsx
│   │   ├── NewBook.jsx
│   │   └── Recommend.jsx
│   ├── App.jsx
│   ├── cache.js
│   ├── index.css
│   ├── main.jsx
│   └── queries.js
├── .gitignore
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── README.md
└── vite.config.js
```

All course materials for the Library Frontend exercises **8.** to **12.**, **18.** to **24.** and the optional exercises **26.** and **27.** are located inside the `library-frontend` and `tests-chapter5` folders.

## ✅ Exercises Overview

During the development of the project in the Full Stack Open course, the following tasks were performed.

### 8: Authors view

- Implemented the `Authors` view that shows the details of all authors (name, birth year and the number of books) from the `allAuthors` query.

### 9: Books view

- Implemented the `Books` view that shows the details of all books (title, author and publication year) from the `allBooks` query. The genres are not shown in the table.

### 10: Adding a book

- Implemented the `NewBook` form with the fields labelled `title`, `author`, `published` and `genre`, so that the tests in later chapters can find them. The genres are added to a list one by one with the "add genre" button.
- The `addBook` mutation refetches the queries of the authors and books, so both views are kept up to date after a new book is added.

### 11: Authors birth year

- Implemented the `AuthorForm` component on the Authors view that sets the birth year of an author with the `editAuthor` mutation. The Authors view is kept up to date after the mutation.

### 12: Authors birth year advanced

- The name of the author is chosen from a `select` element that lists only the existing authors, so the birth year can be set only for an existing author.

### 18: Listing books

- Fixed the list of books after the backend changes: the `author` field of a book is now an object, so the query asks for `author { name }` and the view shows `author.name`.

### 19: Log in

- Implemented the `LoginForm` view available from the navigation menu. After the `login` mutation the token is saved in the `localStorage` and the Apollo cache is reset.
- Apollo Client sends the token in the `Authorization: Bearer` header of every request with `setContext` from `@apollo/client/link/context`, so the mutations `addBook` and `editAuthor` work again.
- After login the navigation shows the buttons "add book", "recommend" and "logout". The "Set birth year" form is rendered only for a signed-in user.

### 20: Books by genre, part 1

- The `Books` view has buttons with all the genres found in the books and a button for showing all books. The filtering is done in React.

### 21: Books by genre, part 2

- Implemented the `Recommendations` view that shows the books of the favourite genre of the signed-in user. The favourite genre is read with the `me` query.

### 22: Books by genre with GraphQL

- The filtering of the books by the selected genre is done on the server: the `allBooks` query takes the `genre` variable, and the `useQuery` hook runs again when another genre is selected.

### 23: Up-to-date cache and book recommendations

- After `addBook` the books view is kept up to date: the queries of the books are refetched (or the cache is updated with `cache.updateQuery`), so the list is correct at least after a genre button is pressed.

### 24: Checkup

- Ran the automated Playwright tests from the `tests-chapter5` folder. They test the frontend and its interaction with the backend:

```bash
cd tests-chapter5
npm install && npx playwright install chromium
npm test
```

- Enabled the GitHub Actions workflow `.github/workflows/test-chapter5.yml` so that the tests run on every push to `main`/`master`, next to the workflow of the backend:

```yaml
on:
  push:
    branches: [main, master]
  workflow_dispatch:
```

### 26: OPTIONAL: Subscriptions - client, part 1

- Configured Apollo Client for subscriptions: queries and mutations go through the HTTP link and subscriptions through `GraphQLWsLink` (with `graphql-ws`), chosen with `split`.
- The `BookSubscription` component subscribes to `bookAdded` with `useSubscription` and notifies the user when a new book is added.

### 27: OPTIONAL: Subscriptions - client, part 2

- The books view is updated when the server notifies about a new book: the received book is added to the Apollo cache, so the view is updated in every open browser tab.

**Example client logic (simplified):**

```js
// queries.js
import { gql } from "@apollo/client";

export const ALL_BOOKS = gql`
  query allBooks($genre: String) {
    allBooks(genre: $genre) {
      title
      published
      genres
      author {
        name
      }
    }
  }
`;

export const BOOK_ADDED = gql`
  subscription {
    bookAdded {
      title
      published
      genres
      author {
        name
      }
    }
  }
`;
```

```jsx
// App.jsx
const App = () => {
  const [token, setToken] = useState(localStorage.getItem("library-user-token"));
  const client = useApolloClient();

  useSubscription(BOOK_ADDED, {
    onData: ({ data }) => {
      const book = data.data.bookAdded;
      window.alert(`New book added: ${book.title}`);
      client.cache.updateQuery({ query: ALL_BOOKS }, (cached) => ({
        allBooks: cached ? cached.allBooks.concat(book) : [book],
      }));
    },
  });

  const logout = () => {
    setToken(null);
    localStorage.clear();
    client.resetStore();
  };

  // navigation and pages: authors, books, add, recommend, login
};
```

## 💻 Installation and Running

Follow these steps to run the project locally:

1. Clone the repository:

```bash
git clone https://github.com/realNormanik/full-stack-open-graphql.git
```

2. Start the backend first (see the README of `library-backend`):

```bash
cd full-stack-open/library-backend
npm install
npm start
```

3. Navigate to the frontend directory and install the dependencies:

```bash
cd full-stack-open/library-frontend
npm install
```

4. Start the frontend:

```bash
npm run dev
```

The application is available at [http://localhost:5173](http://localhost:5173). It expects the GraphQL API at [http://localhost:4000](http://localhost:4000) (HTTP for queries and mutations, WebSocket for subscriptions).

### Running the tests

The Playwright tests are located in the `tests-chapter5` folder, next to the `library-frontend` folder:

```bash
cd tests-chapter5
npm install && npx playwright install chromium
npm test
```

## 🚀 Demo

You can view a working version of the project here:
👉 [Vercel](https://part7-bloglist-frontend.vercel.app/)

## 🔐 Demo Login Credentials

| Username     | Password      |
| ------------ | ------------- |
| `testuser`   | `secret`      |

## 🧠 Notes

- The pages are switched with the state of the `App` component, and the navigation changes depending on whether a user is signed in: the buttons "add book", "recommend" and "logout" are visible only after login.
- The token is kept in `localStorage`, so the user stays signed in after a reload. On logout the token is removed and the Apollo cache is reset, so no data of the previous user stays in the browser.
- The form fields of the `NewBook` view have labels (`title`, `author`, `published`, `genre`), because the automated tests find the inputs by their labels.
- The `AuthorForm` uses a `select` element, so a birth year cannot be set for an author that does not exist.
- The `Books` view asks the server for the books of the selected genre, so the filtering is done in the database and not in React.
- If a request fails, check the response of the server in the network tab of the developer console. The Chrome extension [Apollo Client Devtools](https://chromewebstore.google.com/detail/apollo-client-devtools/jdkknkkbebbapilgoeccciglkfbmbnfm) is also very helpful in diagnosing problems with queries and the cache.
- Avoid committing the `node_modules` directory and any `.env` files (they should be listed in `.gitignore`).