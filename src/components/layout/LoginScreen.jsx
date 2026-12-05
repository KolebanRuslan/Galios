import { useState } from 'react';

function LoginScreen({ onLogin, isLeaving }) {
  const [credentials, setCredentials] = useState({
    login: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await onLogin(credentials);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className={`login-screen ${isLeaving ? 'is-leaving' : ''}`}>
      <section className="login-container login-card">
        <div className="login-header">
          <h1>Управление устройством</h1>
          <p>Введите данные учётной записи</p>
        </div>
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login">Логин</label>
            <input
              type="text"
              id="login"
              name="login"
              value={credentials.login}
              onChange={handleChange}
              required
              autoComplete="username"
              disabled={loading || isLeaving}
              autoFocus
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Пароль</label>
            <input
              type="password"
              id="password"
              name="password"
              value={credentials.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
              disabled={loading || isLeaving}
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" className="login-button" disabled={loading || isLeaving}>
            {isLeaving ? 'Вход выполнен' : loading ? 'Проверка...' : 'Войти'}
          </button>
        </form>
      </section>
    </div>
  );
}

export default LoginScreen;
