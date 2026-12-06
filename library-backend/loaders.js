const DataLoader = require("dataloader");
const Book = require("./models/book");

// Batches all `bookCount` lookups made during one request into a single
// aggregation query instead of one `countDocuments` query per author.
const batchBookCounts = async (authorIds) => {
  const counts = await Book.aggregate([
    { $match: { author: { $in: authorIds } } },
    { $group: { _id: "$author", count: { $sum: 1 } } },
  ]);

  const countById = new Map(counts.map((c) => [String(c._id), c.count]));

  // DataLoader needs the results in the same order as the requested keys
  return authorIds.map((id) => countById.get(String(id)) ?? 0);
};

// A new set of loaders has to be created for every request (or subscription),
// so that cached values are never shared between requests.
const createLoaders = () => ({
  bookCount: new DataLoader(batchBookCounts, { cacheKeyFn: String }),
});

module.exports = createLoaders;
