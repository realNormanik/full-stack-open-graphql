import { useState } from 'react'
import { useApolloClient, useSubscription } from '@apollo/client/react'
import Authors from './components/Authors'
import Books from './components/Books'
import NewBook from './components/NewBook'
import Recommend from './components/Recommend'
import LoginForm from './components/LoginForm'
import Footer from './components/Footer'
import { BOOK_ADDED } from './queries'
import { addBookToCache } from './cache'

const App = () => {
  const [page, setPage] = useState('authors')
  const [token, setToken] = useState(localStorage.getItem('library-user-token'))
  const client = useApolloClient()

  useSubscription(BOOK_ADDED, {
    onData: ({ client, data }) => {
      const book = data.data.bookAdded
      addBookToCache(client.cache, book)
      window.alert(`New book added: ${book.title} by ${book.author.name}`)
    },
  })

  const logout = () => {
    setToken(null)
    localStorage.clear()
    client.resetStore()
    setPage('authors')
  }

  const current = (name) => (page === name ? 'page' : undefined)

  return (
    <div className="shell">
      <aside className="sidebar">
        <span className="brand">
          <span className="brand-mark" aria-hidden="true">
            L
          </span>
          Library App
        </span>

        <nav className="nav" aria-label="main">
          <button
            className="nav-link"
            aria-current={current('authors')}
            onClick={() => setPage('authors')}
          >
            authors
          </button>
          <button
            className="nav-link"
            aria-current={current('books')}
            onClick={() => setPage('books')}
          >
            books
          </button>
          {token && (
            <>
              <button
                className="nav-link"
                aria-current={current('add')}
                onClick={() => setPage('add')}
              >
                add book
              </button>
              <button
                className="nav-link"
                aria-current={current('recommend')}
                onClick={() => setPage('recommend')}
              >
                recommend
              </button>
            </>
          )}
        </nav>

        <div className="sidebar-foot">
          <span className="session-state">{token ? 'signed in' : 'guest'}</span>
          {token ? (
            <button className="btn btn-secondary" onClick={logout}>
              logout
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={() => setPage('login')}
            >
              login
            </button>
          )}
        </div>
      </aside>

      <main className="page">
        <Authors show={page === 'authors'} token={token} />

        <Books show={page === 'books'} />

        <NewBook show={page === 'add'} />

        <Recommend show={page === 'recommend'} token={token} />

        <LoginForm
          show={page === 'login'}
          setToken={setToken}
          setPage={setPage}
        />
      </main>
    </div>
  )
}

export default App
