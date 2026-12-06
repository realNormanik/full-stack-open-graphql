import { useState } from "react";
import { useQuery } from "@apollo/client/react";

import { ALL_BOOKS } from "../queries";

const Books = (props) => {
  const [genre, setGenre] = useState(null);
  const allBooksResult = useQuery(ALL_BOOKS);
  const result = useQuery(ALL_BOOKS, {
    variables: { genre: genre || undefined },
    fetchPolicy: "cache-and-network",
  });

  if (!props.show) {
    return null;
  };

  if (!result.data || !allBooksResult.data) {
    return <div className="loading">Loading…</div>;
  };

  const books = result.data.allBooks;
  const genres = [
    ...new Set(allBooksResult.data.allBooks.flatMap((b) => b.genres)),
  ];

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Catalogue</span>
        <h2>Books</h2>
        <p className="page-lead">
          Every title in the collection. Narrow it down by genre.
        </p>
      </div>

      <div className="chip-bar">
        <button
          className="chip"
          aria-pressed={!genre}
          onClick={() => setGenre(null)}
        >
          All genres
        </button>
        {genres.map((g) => (
          <button
            className="chip"
            key={g}
            aria-pressed={genre === g}
            onClick={() => setGenre(g)}
          >
            {g}
          </button>
        ))}
      </div>

      {genre && (
        <div className="filter-note">
          in genre <b>{genre}</b>
        </div>
      )}

      {books.length === 0 ? (
        <div className="empty">Nothing on the shelf yet.</div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Author</th>
                <th scope="col" className="cell-num">
                  Published
                </th>
              </tr>
            </thead>
            <tbody>
              {books.map((a) => (
                <tr key={a.id}>
                  <td>{a.title}</td>
                  <td>{a.author.name}</td>
                  <td className="cell-num">{a.published}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

export default Books;
