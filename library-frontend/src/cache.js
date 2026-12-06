import { ALL_BOOKS } from "./queries";

// Adds a book to every cached `allBooks` result it belongs to:
//  - the unfiltered list (also used for the genre buttons and recommendations)
//  - the filtered list of each of the book's genres (if that filter was loaded)
// Books are compared by id, so the same book is never added twice
// (e.g. when the subscription fires for the tab that added the book itself).
export const addBookToCache = (cache, addedBook) => {
  const addTo = (variables) =>
    cache.updateQuery({ query: ALL_BOOKS, variables }, (data) => {
      // this query isn't in the cache, nothing to update
      if (!data) {
        return undefined;
      }

      if (data.allBooks.some((b) => b.id === addedBook.id)) {
        return undefined;
      }

      return { allBooks: data.allBooks.concat(addedBook) };
    });

  addTo({});

  for (const genre of addedBook.genres) {
    addTo({ genre });
  }
};
