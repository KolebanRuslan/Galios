import { useEffect, useState } from 'react';
import { api } from '../../services/api';

const emptyAccount = {
  login: '',
  password: '',
  'admin-privilege': false,
};

function Users({ user }) {
  const isAdmin = user?.['admin-privilege'] === true;
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [accountForm, setAccountForm] = useState(emptyAccount);
  const [browserStatus, setBrowserStatus] = useState('');
  const [loading, setLoading] = useState(isAdmin);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const loadAccounts = async () => {
    if (!isAdmin) return;

    setLoading(true);
    try {
      const data = await api.get('/account-list');
      setAccounts(data.list || []);
    } catch (error) {
      setMessage({ type: 'error', text: 'Не удалось получить список пользователей.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, [isAdmin]);

  const showMessage = (type, text) => setMessage({ type, text });

  const runAction = async (endpoint, data, successText) => {
    setSaving(true);
    setMessage(null);

    try {
      const response = await api.post(endpoint, data);
      if (!response.done) {
        throw new Error('Операция отклонена устройством.');
      }

      showMessage('success', successText);
      await loadAccounts();
      return true;
    } catch (error) {
      showMessage('error', error.message || 'Не удалось выполнить операцию.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const openCreateForm = () => {
    setSelectedAccount(null);
    setAccountForm(emptyAccount);
    setMessage(null);
  };

  const openEditForm = (account) => {
    setSelectedAccount(account.login);
    setAccountForm({
      login: account.login,
      password: account.password,
      'admin-privilege': account['admin-privilege'],
    });
    setMessage(null);
  };

  const closeForm = () => {
    setSelectedAccount(null);
    setAccountForm(emptyAccount);
  };

  const saveAccount = async (event) => {
    event.preventDefault();
    const saved = await runAction(
      '/account-add',
      accountForm,
      selectedAccount ? 'Учётная запись обновлена.' : 'Учётная запись создана.',
    );

    if (saved) closeForm();
  };

  const deleteAccount = async (event, account) => {
    event.stopPropagation();
    if (!window.confirm(`Удалить учётную запись «${account.login}»?`)) return;
    await runAction('/account-delete', { login: account.login }, `Учётная запись «${account.login}» удалена.`);
    if (selectedAccount === account.login) closeForm();
  };

  const setAccountStatus = async (event, account, enabled) => {
    event.stopPropagation();
    await runAction(
      enabled ? '/account-enable' : '/account-disable',
      { login: account.login },
      enabled ? `Учётная запись «${account.login}» разрешена.` : `Учётная запись «${account.login}» запрещена.`,
    );
  };

  const saveBrowserStatus = async () => {
    setSaving(true);
    setMessage(null);

    try {
      const response = await api.post('/set-browser-status', { 'browser-status': browserStatus });
      if (!response.done) throw new Error('Состояние не сохранено устройством.');
      showMessage('success', 'Состояние клиента сохранено на сервере.');
    } catch (error) {
      showMessage('error', error.message || 'Не удалось сохранить состояние клиента.');
    } finally {
      setSaving(false);
    }
  };

  const loadBrowserStatus = async () => {
    setSaving(true);
    setMessage(null);

    try {
      const response = await api.get('/get-browser-status');
      setBrowserStatus(response['browser-status'] || '');
      showMessage('success', 'Состояние клиента загружено с сервера.');
    } catch (error) {
      showMessage('error', error.message || 'Не удалось загрузить состояние клиента.');
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="users-section">
        <h2>Пользователи</h2>
        <div className="section-placeholder">
          <p>Список пользователей и управление учётными записями доступны только администратору.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="users-section">
      <div className="section-heading">
        <div>
          <h2>Пользователи</h2>
          <p>Управление учётными записями устройства.</p>
        </div>
        <button type="button" className="btn-primary" onClick={openCreateForm} disabled={saving}>
          Создать учётную запись
        </button>
      </div>

      {message && <div className={`operation-message ${message.type}`}>{message.text}</div>}

      <div className="users-layout">
        <div className="users-table">
          {loading ? (
            <div className="section-loading">Загрузка пользователей...</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Логин</th>
                  <th>Привилегия</th>
                  <th>Статус</th>
                  <th aria-label="Действия" />
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr
                    key={account.login}
                    className={`${account['admin-privilege'] ? 'is-admin' : ''} ${selectedAccount === account.login ? 'is-selected' : ''}`}
                    onClick={() => openEditForm(account)}
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') openEditForm(account);
                    }}
                  >
                    <td>{account.login}</td>
                    <td>
                      <span className={`privilege-badge ${account['admin-privilege'] ? 'is-admin' : ''}`}>
                        {account['admin-privilege'] ? 'Администратор' : 'Пользователь'}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${account.status ? 'status-active' : 'status-inactive'}`}>
                        {account.status ? 'Разрешён' : 'Запрещён'}
                      </span>
                    </td>
                    <td className="account-actions" onClick={(event) => event.stopPropagation()}>
                      {account.status ? (
                        <button type="button" className="btn-small btn-warning" onClick={(event) => setAccountStatus(event, account, false)} disabled={saving}>
                          Запретить
                        </button>
                      ) : (
                        <button type="button" className="btn-small btn-primary" onClick={(event) => setAccountStatus(event, account, true)} disabled={saving}>
                          Разрешить
                        </button>
                      )}
                      <button type="button" className="btn-small btn-danger" onClick={(event) => deleteAccount(event, account)} disabled={saving}>
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="account-editor">
          <h3>{selectedAccount ? `Изменение: ${selectedAccount}` : 'Новая учётная запись'}</h3>
          <form onSubmit={saveAccount}>
            <div className="form-group">
              <label htmlFor="account-login">Логин</label>
              <input
                id="account-login"
                type="text"
                value={accountForm.login}
                onChange={(event) => setAccountForm({ ...accountForm, login: event.target.value })}
                disabled={Boolean(selectedAccount) || saving}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="account-password">Пароль</label>
              <input
                id="account-password"
                type="password"
                value={accountForm.password}
                onChange={(event) => setAccountForm({ ...accountForm, password: event.target.value })}
                disabled={saving}
                required
              />
            </div>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={accountForm['admin-privilege']}
                onChange={(event) => setAccountForm({ ...accountForm, 'admin-privilege': event.target.checked })}
                disabled={saving || accountForm.login === 'admin' || accountForm.login === 'user'}
              />
              Права администратора
            </label>
            <div className="editor-actions">
              <button type="submit" className="btn-primary" disabled={saving}>
                {selectedAccount ? 'Сохранить изменения' : 'Создать'}
              </button>
              {selectedAccount && (
                <button type="button" className="btn-secondary" onClick={closeForm} disabled={saving}>
                  Отмена
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <section className="browser-status-panel" aria-labelledby="browser-status-heading">
        <div>
          <h3 id="browser-status-heading">Состояние клиента</h3>
          <p>Сохраните или верните строковое состояние браузера с устройства.</p>
        </div>
        <textarea
          value={browserStatus}
          onChange={(event) => setBrowserStatus(event.target.value)}
          maxLength={1024}
          rows={3}
          disabled={saving}
          aria-label="Состояние клиента"
        />
        <div className="editor-actions">
          <button type="button" className="btn-primary" onClick={saveBrowserStatus} disabled={saving}>Сохранить на сервере</button>
          <button type="button" className="btn-secondary" onClick={loadBrowserStatus} disabled={saving}>Вернуть с сервера</button>
        </div>
      </section>
    </div>
  );
}

export default Users;
