import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Edit3,
  Eye,
  EyeOff,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import {
  deleteRsvpById,
  fetchAllRsvps,
  isSupabaseConfigured,
  supabase,
  updateRsvpById,
} from '../lib/supabase';
import type { RsvpRecord } from '../types/rsvp';

export function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(supabase));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'yes' | 'no'>('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAttending, setEditAttending] = useState(true);
  const [editCompanions, setEditCompanions] = useState(0);
  const [editChildrenCount, setEditChildrenCount] = useState(0);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadRsvps = useCallback(async () => {
    if (!session) return;
    setLoadingData(true);
    setDataError('');
    try {
      const rows = await fetchAllRsvps();
      setRsvps(rows);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Erro ao carregar confirmações.');
    } finally {
      setLoadingData(false);
    }
  }, [session]);

  useEffect(() => {
    if (!session) return;
    let ignore = false;

    fetchAllRsvps()
      .then((rows) => {
        if (!ignore) {
          setRsvps(rows);
          setDataError('');
        }
      })
      .catch((err) => {
        if (!ignore) {
          setDataError(err instanceof Error ? err.message : 'Erro ao carregar confirmações.');
        }
      });

    return () => {
      ignore = true;
    };
  }, [session]);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!supabase) return;
    setLoggingIn(true);
    setLoginError('');

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setLoginError('E-mail ou senha inválidos.');
    }
    setLoggingIn(false);
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setRsvps([]);
  };

  const startEdit = (row: RsvpRecord) => {
    setEditingId(row.id);
    setEditName(row.full_name);
    setEditAttending(row.attending);
    setEditCompanions(row.companions);
    setEditChildrenCount(row.children_count ?? 0);
  };

  const saveEdit = async (id: string) => {
    if (editName.trim().length < 2) return;
    setSavingEdit(true);
    try {
      const updated = await updateRsvpById(id, {
        full_name: editName.trim(),
        attending: editAttending,
        companions: editAttending ? editCompanions : 0,
        children_count: editAttending ? editChildrenCount : 0,
      });
      setRsvps((prev) => prev.map((item) => (item.id === id ? updated : item)));
      setEditingId(null);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Erro ao atualizar registro.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (row: RsvpRecord) => {
    const confirmed = window.confirm(`Remover a confirmação de "${row.full_name}"?`);
    if (!confirmed) return;
    try {
      await deleteRsvpById(row.id);
      setRsvps((prev) => prev.filter((item) => item.id !== row.id));
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Erro ao excluir registro.');
    }
  };

  const stats = useMemo(() => {
    const confirmed = rsvps.filter((r) => r.attending);
    const declined = rsvps.filter((r) => !r.attending);
    const totalCompanions = confirmed.reduce((sum, r) => sum + (r.companions || 0), 0);
    const totalChildren = confirmed.reduce((sum, r) => sum + (r.children_count || 0), 0);
    return {
      confirmedCount: confirmed.length,
      declinedCount: declined.length,
      totalCompanions,
      totalChildren,
      totalPeople: confirmed.length + totalCompanions + totalChildren,
    };
  }, [rsvps]);

  const filteredRsvps = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return rsvps.filter((row) => {
      if (filterStatus === 'yes' && !row.attending) return false;
      if (filterStatus === 'no' && row.attending) return false;
      if (query && !row.full_name.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [rsvps, searchTerm, filterStatus]);

  return (
    <main className="admin-page">
      <div className="container">
        <div className="admin-header">
          <div>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: 'var(--color-text-muted)',
                textDecoration: 'none',
                fontSize: '0.88rem',
                marginBottom: '0.5rem',
              }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Voltar ao convite
            </Link>
            <h1 className="admin-title">Painel de Confirmações — Yuri</h1>
          </div>

          {session ? (
            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => void loadRsvps()}
                disabled={loadingData}
              >
                <RefreshCw size={16} aria-hidden="true" />
                Atualizar
              </button>
              <button type="button" className="btn btn--secondary" onClick={handleLogout}>
                <LogOut size={16} aria-hidden="true" />
                Sair
              </button>
            </div>
          ) : null}
        </div>

        {!isSupabaseConfigured ? (
          <div className="alert alert--warning" role="status">
            <strong>Supabase não configurado.</strong> Defina <code>VITE_SUPABASE_URL</code> e{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> no arquivo <code>.env</code> e execute{' '}
            <code>supabase/schema.sql</code> no Supabase.
          </div>
        ) : authLoading ? (
          <p style={{ color: 'var(--color-text-muted)' }}>Verificando acesso...</p>
        ) : !session ? (
          <div className="rsvp-box" style={{ maxWidth: '440px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <ShieldCheck size={24} color="var(--color-red-bright)" aria-hidden="true" />
              <h2 style={{ margin: 0, fontSize: '1.35rem' }}>Acesso Administrativo</h2>
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem', marginTop: 0 }}>
              Entre com o usuário administrador cadastrado no Supabase Auth para visualizar e
              gerenciar as confirmações.
            </p>

            <form className="rsvp-form" onSubmit={handleLogin}>
              <div className="field">
                <label htmlFor="admin-email" className="field__label">
                  E-mail
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  className="field__input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                />
              </div>

              <div className="field">
                <label htmlFor="admin-password" className="field__label">
                  Senha
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className="field__input"
                    style={{ paddingInlineEnd: '3rem' }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    style={{
                      position: 'absolute',
                      insetInlineEnd: '0.4rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 0,
                      color: 'var(--color-text-muted)',
                      minWidth: '40px',
                      minHeight: '40px',
                      cursor: 'pointer',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {loginError ? (
                <div className="alert alert--error" role="alert">
                  {loginError}
                </div>
              ) : null}

              <button type="submit" className="btn btn--primary" disabled={loggingIn}>
                {loggingIn ? 'Entrando...' : 'Entrar no painel'}
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="admin-stats">
              <div className="stat-card stat-card--accent">
                <span className="stat-card__label">Confirmados</span>
                <span className="stat-card__value">{stats.confirmedCount}</span>
              </div>
              <div className="stat-card">
                <span className="stat-card__label">Acompanhantes</span>
                <span className="stat-card__value">{stats.totalCompanions}</span>
              </div>
              <div className="stat-card">
                <span className="stat-card__label">Crianças (até 12)</span>
                <span className="stat-card__value">{stats.totalChildren}</span>
              </div>
              <div className="stat-card">
                <span className="stat-card__label">Total de Pessoas</span>
                <span className="stat-card__value">{stats.totalPeople}</span>
              </div>
              <div className="stat-card">
                <span className="stat-card__label">Não poderão ir</span>
                <span className="stat-card__value">{stats.declinedCount}</span>
              </div>
            </div>

            {dataError ? (
              <div className="alert alert--error" role="alert" style={{ marginBottom: '1rem' }}>
                {dataError}
              </div>
            ) : null}

            <div className="admin-toolbar">
              <search style={{ flex: '1 1 240px' }}>
                <label htmlFor="admin-search" className="visually-hidden">
                  Buscar convidado por nome
                </label>
                <input
                  id="admin-search"
                  type="search"
                  className="field__input"
                  placeholder="Buscar convidado pelo nome..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </search>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn ${filterStatus === 'all' ? 'btn--primary' : 'btn--outline'}`}
                  onClick={() => setFilterStatus('all')}
                >
                  Todos ({rsvps.length})
                </button>
                <button
                  type="button"
                  className={`btn ${filterStatus === 'yes' ? 'btn--primary' : 'btn--outline'}`}
                  onClick={() => setFilterStatus('yes')}
                >
                  Confirmados ({stats.confirmedCount})
                </button>
                <button
                  type="button"
                  className={`btn ${filterStatus === 'no' ? 'btn--primary' : 'btn--outline'}`}
                  onClick={() => setFilterStatus('no')}
                >
                  Ausentes ({stats.declinedCount})
                </button>
              </div>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nome completo</th>
                    <th>Presença</th>
                    <th>Acompanhantes</th>
                    <th>Crianças (≤12)</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingData ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                        Carregando confirmações...
                      </td>
                    </tr>
                  ) : filteredRsvps.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                        Nenhuma confirmação encontrada.
                      </td>
                    </tr>
                  ) : (
                    filteredRsvps.map((row) => {
                      const isEditing = editingId === row.id;
                      return (
                        <tr key={row.id}>
                          <td>
                            {isEditing ? (
                              <input
                                type="text"
                                className="field__input"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                aria-label="Editar nome do convidado"
                              />
                            ) : (
                              <strong>{row.full_name}</strong>
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <select
                                className="field__input"
                                value={editAttending ? 'yes' : 'no'}
                                onChange={(e) => {
                                  const next = e.target.value === 'yes';
                                  setEditAttending(next);
                                  if (!next) {
                                    setEditCompanions(0);
                                    setEditChildrenCount(0);
                                  }
                                }}
                                aria-label="Editar presença"
                              >
                                <option value="yes">Sim</option>
                                <option value="no">Não</option>
                              </select>
                            ) : row.attending ? (
                              <span className="badge badge--yes">Confirmado</span>
                            ) : (
                              <span className="badge badge--no">Não vai</span>
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                type="number"
                                min={0}
                                max={20}
                                className="field__input"
                                style={{ maxWidth: '90px' }}
                                disabled={!editAttending}
                                value={editAttending ? editCompanions : 0}
                                onChange={(e) =>
                                  setEditCompanions(
                                    Math.max(0, Math.min(20, Number(e.target.value) || 0))
                                  )
                                }
                                aria-label="Editar quantidade de acompanhantes"
                              />
                            ) : row.attending ? (
                              row.companions
                            ) : (
                              '—'
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                type="number"
                                min={0}
                                max={20}
                                className="field__input"
                                style={{ maxWidth: '90px' }}
                                disabled={!editAttending}
                                value={editAttending ? editChildrenCount : 0}
                                onChange={(e) =>
                                  setEditChildrenCount(
                                    Math.max(0, Math.min(20, Number(e.target.value) || 0))
                                  )
                                }
                                aria-label="Editar quantidade de crianças até 12 anos"
                              />
                            ) : row.attending ? (
                              row.children_count ?? 0
                            ) : (
                              '—'
                            )}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                              {isEditing ? (
                                <>
                                  <button
                                    type="button"
                                    className="icon-btn"
                                    aria-label="Salvar alterações"
                                    disabled={savingEdit}
                                    onClick={() => void saveEdit(row.id)}
                                  >
                                    <Check size={16} />
                                  </button>
                                  <button
                                    type="button"
                                    className="icon-btn"
                                    aria-label="Cancelar edição"
                                    onClick={() => setEditingId(null)}
                                  >
                                    <X size={16} />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    className="icon-btn"
                                    aria-label={`Editar ${row.full_name}`}
                                    onClick={() => startEdit(row)}
                                  >
                                    <Edit3 size={16} />
                                  </button>
                                  <button
                                    type="button"
                                    className="icon-btn"
                                    aria-label={`Excluir ${row.full_name}`}
                                    onClick={() => void handleDelete(row)}
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

