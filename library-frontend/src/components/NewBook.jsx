import { useState } from 'react'
import { useMutation } from '@apollo/client/react'
import { ADD_BOOK, ALL_AUTHORS } from '../queries'

const NewBook = (props) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [published, setPublished] = useState('')
  const [genre, setGenre] = useState('')
  const [genres, setGenres] = useState([])

  const [addBook] = useMutation(ADD_BOOK, {
    refetchQueries: ['allBooks', { query: ALL_AUTHORS }],
    onError: (error) => {
      console.log(error.message)
    },
  })

  if (!props.show) {
    return null
  }

  const submit = async (event) => {
    event.preventDefault()

    await addBook({
      variables: { title, author, published: Number(published), genres },
    })

    setTitle('')
    setPublished('')
    setAuthor('')
    setGenres([])
    setGenre('')
  }

  const addGenre = () => {
    setGenres(genres.concat(genre))
    setGenre('')
  }

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">New entry</span>
        <h2>add book</h2>
        <p className="page-lead">
          Add a title to the collection. New authors are created on the fly.
        </p>
      </div>

      <div className="panel">
        <form className="form-stack" onSubmit={submit}>
          <label className="form-group">
            <span className="form-label">title</span>
            <input
              className="form-input"
              value={title}
              onChange={({ target }) => setTitle(target.value)}
            />
          </label>
          <label className="form-group">
            <span className="form-label">author</span>
            <input
              className="form-input"
              value={author}
              onChange={({ target }) => setAuthor(target.value)}
            />
          </label>
          <label className="form-group">
            <span className="form-label">published</span>
            <input
              className="form-input"
              type="number"
              value={published}
              onChange={({ target }) => setPublished(target.value)}
            />
          </label>
          <div className="form-inline">
            <label className="form-group flex-1">
              <span className="form-label">genre</span>
              <input
                className="form-input"
                value={genre}
                onChange={({ target }) => setGenre(target.value)}
              />
            </label>
            <button
              className="btn btn-secondary"
              onClick={addGenre}
              type="button"
            >
              add genre
            </button>
          </div>
          <div className="genre-preview">genres: {genres.join(' ')}</div>
          <button className="btn btn-primary" type="submit">
            create book
          </button>
        </form>
      </div>
    </>
  )
}

export default NewBook
