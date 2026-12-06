import { useQuery } from "@apollo/client/react";

import { ALL_BOOKS, ME } from "../queries";

const Recommend = ({ show, token }) => {
  const meResult = useQuery(ME, { skip: !token });
  const booksResult = useQuery(ALL_BOOKS);

  if (!show || !token) {
    return null;
  };

  if (meResult.loading || booksResult.loading || !meResult.data?.me) {
    return <div className="loading">Loading…</div>;
  };

  const favoriteGenre = meResult.data.me.favoriteGenre;
  const books = booksResult.data.allBooks.filter((b) =>
    b.genres.includes(favoriteGenre),
  );

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">For you</span>
        <h2>Recommendations</h2>
      </div>

      <div className="filter-note">
        books in your favorite genre <b>{favoriteGenre}</b>
      </div>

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

export default Recommend;
