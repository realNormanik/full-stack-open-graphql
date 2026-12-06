
const { GraphQLError } = require("graphql");
const jwt = require("jsonwebtoken");
const Author = require("./models/author");
const Book = require("./models/book");
const User = require("./models/user");
const pubsub = require("./pubsub");

const toGraphQLError = (message, invalidArgs, error) =>
  new GraphQLError(`${message}: ${error.message}`, {
    extensions: {
      code: "BAD_USER_INPUT",
      invalidArgs,
    },
  });

// all users share the same hardcoded password, except for the ones listed here
const DEFAULT_PASSWORD = "secret";
const USER_PASSWORDS = {};

const requireLogin = (context) => {
  if (!context.currentUser) {
    throw new GraphQLError("not authenticated", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  };
};

const resolvers = {
  Query: {
    bookCount: () => Book.countDocuments().exec(),
    authorCount: () => Author.countDocuments().exec(),

    allBooks: (root, args) => {
      const filter = args.genre ? { genres: args.genre } : {};
      return Book.find(filter).populate("author").exec();
    },

    allAuthors: () => Author.find({}).exec(),
    me: (root, args, context) => context.currentUser,
  },

  Mutation: {
    addBook: async (root, args, context) => {
      requireLogin(context);

      let author = await Author.findOne({ name: args.author });
      const isNewAuthor = !author;

      if (isNewAuthor) {
        author = new Author({ name: args.author });
      };

      const book = new Book({ ...args, author: author._id });

      try {
        if (isNewAuthor) {
          await author.validate();
        };

        await book.validate();

        if (isNewAuthor) {
          await author.save();
        };

        await book.save();
      } catch (error) {
        throw toGraphQLError(
          "Saving book failed",
          [args.title, args.author],
          error,
        );
      }

      const populatedBook = await book.populate("author");

      pubsub.publish("BOOK_ADDED", { bookAdded: populatedBook });

      return populatedBook;
    },

    editAuthor: async (root, args, context) => {
      requireLogin(context);

      const author = await Author.findOne({ name: args.name });

      if (!author) {
        return null;
      };

      author.born = args.setBornTo;

      try {
        return await author.save();
      } catch (error) {
        throw toGraphQLError("Saving author failed", args.name, error);
      };
    },

    createUser: async (root, args) => {
      const user = new User({
        username: args.username,
        favoriteGenre: args.favoriteGenre,
      });

      try {
        return await user.save();
      } catch (error) {
        throw toGraphQLError("Creating the user failed", args.username, error);
      };
    },

    _resetDatabase: async () => {
      if (process.env.NODE_ENV !== "test") {
        throw new GraphQLError(
          "_resetDatabase is only available in test mode",
        );
      };

      await Author.deleteMany({});
      await Book.deleteMany({});
      await User.deleteMany({});

      return true;
    },

    login: async (root, args) => {
      const user = await User.findOne({ username: args.username });

      const password =
        user && (USER_PASSWORDS[user.username] || DEFAULT_PASSWORD);

      if (!user || args.password !== password) {
        throw new GraphQLError("wrong credentials", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      };

      const userForToken = {
        username: user.username,
        id: user._id,
      };

      return {
        value: jwt.sign(userForToken, process.env.JWT_SECRET),
      };
    },
  },

  Subscription: {
    bookAdded: {
      subscribe: () => pubsub.asyncIterableIterator("BOOK_ADDED"),
    },
  },

  Author: {
    bookCount: (root, args, { loaders }) =>
      loaders.bookCount.load(root._id),
  },
};

module.exports = resolvers;
