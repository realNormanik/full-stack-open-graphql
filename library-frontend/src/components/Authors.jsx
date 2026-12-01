import { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client/react'
import { ALL_AUTHORS, EDIT_AUTHOR } from '../queries'

const Authors = (props) => {
  const result = useQuery(ALL_AUTHORS)
  const [name, setName] = useState('')
  const [born, setBorn] = useState('')

  const [editAuthor] = useMutation(EDIT_AUTHOR, {
    refetchQueries: [{ query: ALL_AUTHORS }],
    onError: (error) => {
      console.log(error.message)
    },
  })

  if (!props.show) {
    return null
  }

  if (result.loading) {
    return <div className="loading">loading...</div>
  }

  const authors = result.data.allAuthors
  const selectedName = name || authors[0]?.name || ''

  const submit = async (event) => {
    event.preventDefault()

    await editAuthor({
      variables: { name: selectedName, setBornTo: Number(born) },
    })

    setBorn('')
  }

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Index</span>
        <h2>authors</h2>
        <p className="page-lead">
          Everyone on the shelf, with birth year and book count.
        </p>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <tbody>
            <tr>
              <th>name</th>
              <th>born</th>
              <th className="cell-num">books</th>
            </tr>
            {authors.map((a) => (
              <tr key={a.id}>
                <td>{a.name}</td>
                <td>{a.born}</td>
                <td className="cell-num">{a.bookCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {props.token && (
        <div className="panel">
          <h3>Set birthyear</h3>
          <form className="form-inline" onSubmit={submit}>
            <label className="form-group flex-1">
              <span className="form-label">name</span>
              <select
                className="form-input cursor-pointer"
                name="name"
                value={selectedName}
                onChange={({ target }) => setName(target.value)}
              >
                {authors.map((a) => (
                  <option key={a.id} value={a.name}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-group sm:w-36">
              <span className="form-label">born</span>
              <input
                className="form-input"
                type="number"
                value={born}
                onChange={({ target }) => setBorn(target.value)}
              />
            </label>
            <button className="btn btn-primary" type="submit">
              update author
            </button>
          </form>
        </div>
      )}
    </>
  )
}

export default Authors
