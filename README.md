# Full Stack Open - GraphQL

This document provides a summary of my learning experience while completing the **[GraphQL](https://courses.mooc.fi/org/uh-cs/courses/full-stack-open-graphql)** part of the **[Full Stack Open](https://fullstackopen.com/en/)** course offered by the University of Helsinki. The course focuses on building a full stack application around GraphQL: designing a schema, implementing an Apollo Server backend with MongoDB, authenticating users with tokens, and using Apollo Client in a React frontend with a cache and real-time subscriptions. Through hands-on exercises and practical projects, I gained experience in designing GraphQL APIs, storing data in a database, handling errors and authentication, and verifying the result with automated tests.

## 📚 Course Overview

The GraphQL part covers the following topics:

- **GraphQL Basics**: Describing data with a schema, writing queries and mutations, and using optional parameters and variables.
- **Apollo Server**: Building a GraphQL backend with type definitions and resolvers.
- **Database Integration**: Storing authors, books and users in MongoDB with Mongoose, and splitting the backend into multiple files.
- **Error Handling and Validation**: Turning database validation errors into meaningful `GraphQLError` messages.
- **User Management and Authentication**: Creating users, logging in, and protecting mutations with tokens.
- **Apollo Client**: Using queries, mutations, variables and the cache in a React application.
- **Subscriptions**: Delivering new data to clients in real time with WebSockets.
- **Performance**: Recognizing and solving the n+1 problem.
- **Testing and Continuous Integration**: Running automated tests for the backend and the frontend and automating them with GitHub Actions.

## 🧠 Skills and Knowledge Acquired

### 🔷 GraphQL Fundamentals

- Designed a schema with the types `Book`, `Author`, `User` and `Token`, and wrote the `Query`, `Mutation` and `Subscription` types.
- Implemented the queries `bookCount`, `authorCount`, `allBooks` and `allAuthors`, including the optional parameters `author` and `genre` that also work together.
- Implemented the mutations `addBook` and `editAuthor`, including creating an author automatically when a book is added with a new author name.
- Understood how GraphQL lets the client ask for exactly the fields it needs, and how nested objects such as the author of a book are resolved.

### 🚀 Apollo Server Backend

- Built the backend with Apollo Server and resolvers for every query, mutation and subscription.
- Refactored the code into separate files: `index.js`, `schema.js`, `resolvers.js` and the `models` folder.
- Computed fields such as `bookCount` in resolvers instead of storing them.

### 🗄️ Database Integration

- Stored the data in MongoDB with Mongoose and configured the connection and the database name through environment variables.
- Changed the schema so that a book contains the whole `Author` object instead of only the name.
- Filtered books by genre directly in the database query.
- Created the initial data on the first connection to an empty database.

### 🛡️ Validation and Authentication

- Handled Mongoose validation errors by throwing a `GraphQLError` with a suitable message.
- Added the `User` type, the `me` query and the `createUser` and `login` mutations.
- Created and verified JSON Web Tokens and read the current user from the token for every request in the Apollo `context`.
- Allowed `addBook` and `editAuthor` only for signed-in users.

### ⚛️ Apollo Client in React

- Built the `Authors`, `Books`, `NewBook`, `AuthorForm`, `LoginForm` and `Recommendations` views.
- Used `useQuery`, `useMutation` and query variables, and kept the views up to date after mutations.
- Built the birth year form with a `select` element so it works only for existing authors.
- Saved the token in `localStorage`, sent it in the `Authorization` header with `setContext`, and reset the cache on logout.
- Filtered books by genre in React and then with a GraphQL query to the server, and showed recommendations based on the favourite genre of the user.
- Kept the Apollo cache consistent after adding a book.

### 📡 Subscriptions

- Implemented the `bookAdded` subscription on the server with `PubSub` and WebSockets.
- Used `useSubscription` on the client, notified the user about new books and updated the books view in every open browser tab.

### ⚡ The n+1 Problem

- Recognized the n+1 problem in the `allAuthors` query with the `bookCount` field and solved it by counting the books of all authors in a single aggregated query.

### 🧪 Testing and Continuous Integration

- Ran automated tests for the backend, using a separate in-memory database and a `_resetDatabase` mutation that works only in test mode.
- Ran Playwright tests for the frontend and its interaction with the backend.
- Enabled and maintained GitHub Actions workflows that run both test suites on every push.

### 🛠️ Projects and Exercises

Throughout the GraphQL part, I completed 28 exercises, including:

- **Library Backend**: Building a GraphQL API with Apollo Server and MongoDB, with validation, user login, token-protected mutations, a subscription and a solution to the n+1 problem.
- **Library Frontend**: Building a React client with Apollo Client, with views for authors and books, adding books, setting birth years, logging in, genre filtering, recommendations, an up-to-date cache and real-time notifications.
- **Tests**: Running the backend and frontend tests locally and passing both workflows on GitHub.

## 📜 Certificate of Completion

By successfully completing the GraphQL part of the Full Stack Open course, I earned the following certificate from the University of Helsinki:

**GraphQL Certificate**: [View Certificate](https://courses.mooc.fi/certificates/validate/7r9jyv2i9h9fgky)

## 🎓 ECTS Credits

The GraphQL part is part of the Full Stack Open course offered by the University of Helsinki. The course provides opportunities to earn ECTS (European Credit Transfer and Accumulation System) credits through completed exercises and examinations.

The GraphQL part contributes to the overall Full Stack Open curriculum, which offers university-level credits upon meeting the applicable course requirements. Detailed information about ECTS credits, enrollment, and examination requirements is available in the [Full Stack Open course materials](https://fullstackopen.com/en/).

## 📌 Conclusion

Completing the GraphQL part has strengthened my understanding of how to build and organize full stack applications around a GraphQL API. Through practical exercises, I gained hands-on experience in designing schemas, implementing resolvers with Apollo Server and MongoDB, authenticating users, using Apollo Client with its cache in React, delivering real-time updates with subscriptions, and verifying application behavior with automated tests and continuous integration.

The knowledge acquired throughout this part has provided me with a solid foundation for building maintainable, full stack web applications with a flexible and efficient API.