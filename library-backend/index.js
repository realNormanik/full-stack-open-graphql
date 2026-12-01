require("dotenv").config()
const mongoose = require("mongoose")
const { ApolloServer } = require("@apollo/server")
const { startStandaloneServer } = require("@apollo/server/standalone")
const jwt = require("jsonwebtoken")

const User = require("./models/user")

const typeDefs = require("./schema")
const resolvers = require("./resolvers")
const seed = require("./seed")

mongoose.set("strictQuery", false)

const MONGODB_NAME = process.env.MONGODB_NAME
const MONGODB_URI = process.env.MONGODB_URI

console.log("connecting to", MONGODB_URI)

mongoose
  .connect(MONGODB_URI, { dbName: MONGODB_NAME })
  .then(async () => {
    console.log("connected to MongoDB")
    await seed()
  })
  .catch((error) => {
    console.log("error connection to MongoDB:", error.message)
  })

const server = new ApolloServer({
  typeDefs,
  resolvers,
})

startStandaloneServer(server, {
  listen: { port: 4000 },
  context: async ({ req }) => {
    const auth = req.headers.authorization
    if (auth && auth.startsWith("Bearer ")) {
      try {
        const decodedToken = jwt.verify(auth.substring(7), process.env.JWT_SECRET)
        const currentUser = await User.findById(decodedToken.id)
        return { currentUser }
      } catch (error) {
        return {}
      }
    }
    return {}
  },
}).then(({ url }) => {
  console.log(`Server ready at ${url}`)
})
