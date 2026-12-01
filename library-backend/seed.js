const Author = require("./models/author")
const Book = require("./models/book")
const User = require("./models/user")

const authors = [
  { name: "Robert Martin", born: 1952 },
  { name: "Martin Fowler", born: 1963 },
  { name: "Fyodor Dostoevsky", born: 1821 },
  { name: "Joshua Kerievsky" }, // birthyear not known
  { name: "Sandi Metz" }, // birthyear not known
]

const books = [
  {
    title: "Clean Code",
    published: 2008,
    author: "Robert Martin",
    genres: ["refactoring"],
  },
  {
    title: "Agile software development",
    published: 2002,
    author: "Robert Martin",
    genres: ["agile", "patterns", "design"],
  },
  {
    title: "Refactoring, edition 2",
    published: 2018,
    author: "Martin Fowler",
    genres: ["refactoring"],
  },
  {
    title: "Refactoring to patterns",
    published: 2008,
    author: "Joshua Kerievsky",
    genres: ["refactoring", "patterns"],
  },
  {
    title: "Practical Object-Oriented Design, An Agile Primer Using Ruby",
    published: 2012,
    author: "Sandi Metz",
    genres: ["refactoring", "design"],
  },
  {
    title: "Crime and punishment",
    published: 1866,
    author: "Fyodor Dostoevsky",
    genres: ["classic", "crime"],
  },
  {
    title: "Demons",
    published: 1872,
    author: "Fyodor Dostoevsky",
    genres: ["classic", "revolution"],
  },
]

const testUser = {
  username: "testuser",
  favoriteGenre: "refactoring",
}

const seed = async () => {
  const authorCount = await Author.countDocuments()
  const bookCount = await Book.countDocuments()
  const userCount = await User.countDocuments()
  if (authorCount > 0 || bookCount > 0 || userCount > 0) {
    return
  }

  const savedAuthors = await Author.insertMany(authors)
  const authorIds = {}
  savedAuthors.forEach((a) => {
    authorIds[a.name] = a._id
  })

  await Book.insertMany(books.map((b) => ({ ...b, author: authorIds[b.author] })))
  await new User(testUser).save()
  console.log("database seeded with initial data")
}

module.exports = seed
