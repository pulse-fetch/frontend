import { useState, type FormEvent } from 'react';
import { PulseLogo } from './PulseLogo';
import { AuthModal } from './AuthModal';
import { useAuth } from '../context/AuthContext';
import * as api from '../api/client';
import { ApiRequestError } from '../api/client';

interface HeaderProps {
  onHistoryCleared: () => void;
}

export function Header({ onHistoryCleared }: HeaderProps) {
  const { status, user, logout, refreshUser } = useAuth();
  const [modalMode, setModalMode] = useState<'login' | 'register' | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState('');
  const [renameBusy, setRenameBusy] = useState(false);
  const [renameError, setRenameError] = useState<string | null>(null);

  const [clearConfirm, setClearConfirm] = useState(false);
  const [clearBusy, setClearBusy] = useState(false);
  const [clearError, setClearError] = useState<string | null>(null);

  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function resetMenuState() {
    setRenaming(false);
    setRenameError(null);
    setClearConfirm(false);
    setClearError(null);
    setDeleteConfirm(false);
    setDeleteError(null);
  }

  function closeMenu() {
    setMenuOpen(false);
    resetMenuState();
  }

  async function handleRenameSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    setRenameBusy(true);
    setRenameError(null);
    try {
      await api.updateName(trimmed);
      await refreshUser();
      setRenaming(false);
      setNewName('');
    } catch (err) {
      setRenameError(err instanceof ApiRequestError ? err.message : 'Не удалось изменить имя');
    } finally {
      setRenameBusy(false);
    }
  }

  async function handleClearHistory() {
    if (!clearConfirm) {
      setClearConfirm(true);
      return;
    }
    setClearBusy(true);
    setClearError(null);
    try {
      await api.deleteHistory();
      onHistoryCleared();
      setClearConfirm(false);
    } catch (err) {
      setClearError(err instanceof ApiRequestError ? err.message : 'Не удалось очистить историю');
    } finally {
      setClearBusy(false);
    }
  }

  async function handleDeleteAccount() {
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      return;
    }
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await api.deleteAccount();
      onHistoryCleared();
      closeMenu();
      await logout();
    } catch (err) {
      setDeleteError(err instanceof ApiRequestError ? err.message : 'Не удалось удалить аккаунт');
      setDeleteBusy(false);
    }
  }

  return (
    <header className="header">
      <PulseLogo />

      <div className="header-auth">
        {status === 'authenticated' && user ? (
          <div className="user-menu">
            <button type="button" className="user-chip" onClick={() => setMenuOpen((v) => !v)}>
              <span className="user-chip-avatar">{user.username.slice(0, 1).toUpperCase()}</span>
              <span className="user-chip-name">{user.username}</span>
            </button>

            {menuOpen && (
              <div className="user-dropdown" onMouseLeave={closeMenu}>
                <div className="user-dropdown-email">{user.email}</div>

                {/* rename */}
                {renaming ? (
                  <form className="user-dropdown-form" onSubmit={handleRenameSubmit}>
                    <input
                      className="user-dropdown-input"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder={user.username}
                      autoFocus
                    />
                    {renameError && <p className="user-dropdown-error">{renameError}</p>}
                    <div className="user-dropdown-row">
                      <button type="submit" className="user-dropdown-item" disabled={renameBusy}>
                        {renameBusy ? 'Сохраняю…' : 'Сохранить'}
                      </button>
                      <button
                        type="button"
                        className="user-dropdown-item user-dropdown-item-muted"
                        onClick={() => {
                          setRenaming(false);
                          setRenameError(null);
                        }}
                      >
                        Отмена
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    className="user-dropdown-item"
                    onClick={() => {
                      resetMenuState();
                      setRenaming(true);
                      setNewName(user.username);
                    }}
                  >
                    Изменить имя
                  </button>
                )}

                {/* clear history */}
                <button type="button" className="user-dropdown-item" onClick={handleClearHistory} disabled={clearBusy}>
                  {clearBusy ? 'Очищаю…' : clearConfirm ? 'Точно очистить? Нажмите ещё раз' : 'Очистить историю'}
                </button>
                {clearError && <p className="user-dropdown-error">{clearError}</p>}

                <div className="user-dropdown-divider" />

                {/* delete account */}
                <button
                  type="button"
                  className="user-dropdown-item user-dropdown-item-danger"
                  onClick={handleDeleteAccount}
                  disabled={deleteBusy}
                >
                  {deleteBusy ? 'Удаляю…' : deleteConfirm ? 'Точно удалить? Нажмите ещё раз' : 'Удалить аккаунт'}
                </button>
                {deleteError && <p className="user-dropdown-error">{deleteError}</p>}

                <button
                  type="button"
                  className="user-dropdown-item"
                  onClick={() => {
                    closeMenu();
                    logout();
                  }}
                >
                  Выйти
                </button>
              </div>
            )}
          </div>
        ) : status === 'guest' ? (
          <div className="header-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setModalMode('login')}>
              Вход
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setModalMode('register')}>
              Регистрация
            </button>
          </div>
        ) : (
          <div className="header-actions header-actions-loading" aria-hidden="true" />
        )}
      </div>

      {modalMode && <AuthModal initialMode={modalMode} onClose={() => setModalMode(null)} />}
    </header>
  );
}
