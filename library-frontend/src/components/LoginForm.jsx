
import { useState, useEffect } from "react";
import { useMutation } from "@apollo/client/react";

import { LOGIN } from "../queries";

const LoginForm = ({ show, setToken, setPage }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [login, result] = useMutation(LOGIN, {
    onError: (error) => {
      console.log(error.message);
      setErrorMessage("login failed: wrong username or password");
    },
  });

  useEffect(() => {
    if (result.data) {
      const token = result.data.login.value;
      setToken(token);
      localStorage.setItem("library-user-token", token);
      setPage("authors");
    }
  }, [result.data]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!show) {
    return null;
  };

  const submit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    await login({ variables: { username, password } });

    setUsername("");
    setPassword("");
  };

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Members</span>
        <h2>Login</h2>
        <p className="page-lead">
          Sign in to add books, set birth years and get recommendations.
        </p>
      </div>

      {errorMessage && (
        <div className="notice-error" role="alert">
          {errorMessage}
        </div>
      )}

      <div className="panel">
        <form className="form-stack" onSubmit={submit}>
          <label className="form-group">
            <span className="form-label">Username</span>
            <input
              className="form-input"
              value={username}
              onChange={({ target }) => setUsername(target.value)}
            />
          </label>

          <label className="form-group">
            <span className="form-label">Password</span>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={({ target }) => setPassword(target.value)}
            />
          </label>

          <button className="btn btn-primary" type="submit">
            Login
          </button>
        </form>
      </div>
    </>
  );
};

export default LoginForm;
