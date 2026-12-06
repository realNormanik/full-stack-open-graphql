# Full Stack Open - GraphQL - Library Backend

This project is the "Library Backend" application from the [Full Stack Open](https://courses.mooc.fi/org/uh-cs/courses/full-stack-open-graphql) course, part 8 (GraphQL). The application is a GraphQL API for a small library: it returns books and authors, lets signed-in users add books and edit the birth year of authors, handles user registration and login with tokens, and notifies subscribers about new books. The backend is built with [Apollo Server](https://www.apollographql.com/docs/apollo-server/), the data is stored in MongoDB through [Mongoose](https://mongoosejs.com/), and the code is split into several files (`index.js`, `loaders.js`, `pubsub.js`, `resolvers.js`, `schema.js`  and the `models` folder).

## 🗂️ Project Structure

The repository follows the layout required by the course (the backend in `library-backend`, the frontend in `library-frontend` and the folders with automated tests), and the Library Backend application itself lives inside the `library-backend` folder:

```
library-backend/
├── models/
│   ├── author.js
│   ├── book.js
│   └── user.js
├── .gitignore
├── index.js
├── loaders.js
├── package-lock.json
├── package.json
├── pubsub.js
├── resolvers.js
├── schema.js
└── seed.js
```

All course materials for the Library Backend exercises **1.** to **17.** and the optional exercises **25.** and **28.** are located inside the `library-backend` and `tests-chapter4` folders.

## ✅ Exercises Overview

During the development of the project in the Full Stack Open course, the following tasks were performed.

### 1: The number of books and authors

- Copied the contents of the [fs-graphql](https://github.com/fullstack-hy2020/fs-graphql) repository to the root of the part 8 repository, so that it contains the folders `.github`, `library-backend`, `library-frontend`, `tests-chapter4` and `tests-chapter5`.
- Implemented the queries `bookCount` and `authorCount`, which return the number of books and the number of authors.

### 2: All books

- Implemented the query `allBooks`, which returns the details of all books (`title`, `author`, `published` and `genres`).

### 3: All authors

- Implemented the query `allAuthors`, which returns the details of all authors. The response also contains the field `bookCount` with the number of books written by the author.

### 4: Books of an author

- Extended the `allBooks` query with the optional parameter `author`. The response contains only the books written by that author.

### 5: Books by genre

- Extended the `allBooks` query with the optional parameter `genre`. The response contains only the books of that genre.
- The query works when both optional parameters (`author` and `genre`) are given at the same time.

### 6: Adding a book

- Implemented the mutation `addBook`, which takes `title`, `author`, `published` and `genres`.
- If the author is not yet saved on the server, a new author is added to the system. The birth year of a new author is `null`.

### 7: Updating the birth year of an author

- Implemented the mutation `editAuthor(name, setBornTo)`, which sets the birth year of an author. When the author exists, the edited author is returned, otherwise the mutation returns `null`.

### 13: Database, part 1

- Refactored the code into multiple files: the server setup is in `index.js`, the GraphQL schema in `schema.js`, the resolvers in `resolvers.js` and the Mongoose schemas in the `models` folder.
- The data is stored in MongoDB. The connection is configured with `MONGODB_URI` (the connection string of the cluster) and `MONGODB_NAME` (the name of the database) from `.env`.
- Changed the `Book` type so that `author` is an `Author` object with all the author details, not only a name. The schema of the `addBook` mutation stays the same, only the name of the author is given.
- On the first connection to an empty database the backend creates the initial authors and books, the same as the original in-memory data.

### 14: Database, part 2

- All queries and mutations work with the database, including the `allBooks` query with the `genre` parameter (the filter is done in the database query on the `genres` array).
- The `author` parameter of `allBooks` and the `bookCount` field of the author are resolved from the database as well.

### 15: Database, part 3

- The database validation errors (for example a book title or an author name that is too short) are handled sensibly: they are caught and a `GraphQLError` with a suitable message is thrown.

### 16: User and logging in

- Added the `User` and `Token` types, the query `me` and the mutations `createUser` and `login`. As in the course material, all users have the same hardcoded password.
- The token is a JWT signed with a secret from the environment, and the user is read from it for every request in the Apollo `context`.
- The mutations `addBook` and `editAuthor` are possible only if the request includes a valid token, otherwise a `GraphQLError` with the code `UNAUTHENTICATED` is thrown.

### 17: Checkup

- Added the mutation `_resetDatabase` to `schema.js` and the corresponding resolver to `resolvers.js`. It deletes all authors, books and users and works only when `NODE_ENV` is set to `test`, otherwise it throws a `GraphQLError`.
- Ran the automated tests from the `tests-chapter4` folder (they use a separate in-memory database, so the real data is never touched):

```bash
cd tests-chapter4
npm install
npm test
```

- Enabled the GitHub Actions workflow `.github/workflows/test-chapter4.yml` so that the tests run on every push to `main`/`master`:

```yaml
on:
  push:
    branches: [main, master]
  workflow_dispatch:
```

### 25: OPTIONAL: Subscriptions - server

- Implemented the subscription `bookAdded`, which sends the details of every new book to its subscribers. The `addBook` mutation publishes the event with `PubSub`, and the server uses `graphql-ws` on the same HTTP server.

### 28: OPTIONAL: n+1

- Solved the n+1 problem of the query `allAuthors { name bookCount }`. Instead of counting the books in a separate database query for every author, the number of books per author is computed in one aggregated query for all authors.

**Example schema (simplified):**

```graphql
type Book {
  title: String!
  published: Int!
  author: Author!
  genres: [String!]!
  id: ID!
}

type Author {
  name: String!
  born: Int
  bookCount: Int!
  id: ID!
}

type User {
  username: String!
  favoriteGenre: String!
  id: ID!
}

type Token {
  value: String!
}

type Query {
  bookCount: Int!
  authorCount: Int!
  allBooks(author: String, genre: String): [Book!]!
  allAuthors: [Author!]!
  me: User
}

type Mutation {
  addBook(
    title: String!
    author: String!
    published: Int!
    genres: [String!]!
  ): Book!
  editAuthor(name: String!, setBornTo: Int!): Author
  createUser(username: String!, favoriteGenre: String!): User
  login(username: String!, password: String!): Token
  _resetDatabase: Boolean
}

type Subscription {
  bookAdded: Book!
}
```

**Example resolver logic (simplified):**

```js
// resolvers.js
const resolvers = {
  Query: {
    bookCount: async () => Book.collection.countDocuments(),
    authorCount: async () => Author.collection.countDocuments(),
    allBooks: async (root, args) => {
      const filter = {}
      if (args.genre) filter.genres = args.genre;
      if (args.author) {
        const author = await Author.findOne({ name: args.author });
        if (!author) return [];
        filter.author = author._id;
      };
      return Book.find(filter).populate("author");
    },
    me: (root, args, context) => context.currentUser,
  },
  Mutation: {
    addBook: async (root, args, context) => {
      if (!context.currentUser) {
        throw new GraphQLError("not authenticated", {
          extensions: { code: "UNAUTHENTICATED" },
        });
      };
      // find or create the author, save the book, publish bookAdded
    },
    _resetDatabase: async () => {
      if (process.env.NODE_ENV !== "test") {
        throw new GraphQLError("_resetDatabase is only available in test mode");
      };
      await Author.deleteMany({});
      await Book.deleteMany({});
      await User.deleteMany({});
      return true;
    },
  },
};
```

## 💻 Installation and Running

Follow these steps to run the project locally:

1. Clone the repository:

```bash
git clone https://github.com/realNormanik/full-stack-open-graphql.git
```

2. Navigate to the backend directory:

```bash
cd full-stack-open/library-backend
```

3. Install the dependencies:

```bash
npm install
```

4. Fill in the connection to MongoDB and the secret for the tokens in `.env`:

```
MONGODB_URI=<connection string of your MongoDB cluster>
MONGODB_NAME=<name of the database>
JWT_SECRET=<any long random string>
```

5. Start the server:

```bash
npm start
```

The GraphQL API (with the Apollo Sandbox for trying out queries) is available at [http://localhost:4000](http://localhost:4000).

### Example queries

```graphql
query {
  allBooks(author: "Robert Martin", genre: "refactoring") {
    title
    author {
      name
    }
  }
}

mutation {
  login(username: "<username>", password: "<password>") {
    value
  }
}
```

The token received from `login` is sent in the HTTP header `Authorization: Bearer <token>` with the requests that use `addBook` and `editAuthor`.

### Running the tests

The automated tests are located in the `tests-chapter4` folder, next to the `library-backend` folder. They start the backend in the test mode (`NODE_ENV=test`) with a separate in-memory database:

```bash
cd tests-chapter4
npm install
npm test
```

## 🧠 Notes

- The backend is split into `index.js` (server, database connection, context), `schema.js` (type definitions), `resolvers.js` (queries, mutations and the subscription) and `models/` (Mongoose schemas `Author`, `Book` and `User`).
- The database is selected by `MONGODB_URI` and `MONGODB_NAME` from `.env`. The name of the database is passed to Mongoose as `dbName`, so one cluster can hold several databases.
- On the first start with an empty database the backend creates the initial authors and books, so there is something to query right away.
- Although `author` is an object inside a book, the `addBook` mutation still takes only the name of the author. When the author does not exist yet, it is created together with the book.
- The mutation `_resetDatabase` exists only for the tests and refuses to work outside of `NODE_ENV=test`, so the real data cannot be deleted by accident.
- The validation errors from Mongoose are converted to `GraphQLError`, so the client gets a readable message instead of a generic server error.
- Avoid committing the `node_modules` directory and the `.env` file (both should be listed in `.gitignore`).