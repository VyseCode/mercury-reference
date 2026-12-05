"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

type View = "Overview" | "Transfers" | "Payees" | "Cards" | "Transactions" | "Statements" | "Team";
type Account = { _id: string; key: string; name: string; type: string; number: string; balance: number; status: string; tint: string };
type Transaction = { _id: string; description: string; merchant: string; amount: number; direction: "in" | "out"; category: string; status: string; date: string; accountKey: string; reference: string; simulated?: boolean };
type Recipient = { _id: string; name: string; company: string; accountLabel: string; email: string; initials: string };
type DemoCard = { _id: string; holder: string; lastFour: string; label: string; kind: string; status: string; spendLimit: number; spentThisMonth: number };
type Statement = { _id: string; title: string; period: string; date: string; size: string; accountKey: string; status: string };
type Dashboard = { accounts: Account[]; transactions: Transaction[]; recipients: Recipient[]; cards: DemoCard[]; statements: Statement[] };
type Modal = "transfer" | "recipient" | "card" | "statement" | null;
const EMPTY_ACCOUNTS: Account[] = [];
const EMPTY_TRANSACTIONS: Transaction[] = [];
const EMPTY_RECIPIENTS: Recipient[] = [];
const EMPTY_CARDS: DemoCard[] = [];
const EMPTY_STATEMENTS: Statement[] = [];

const navGroups: { label: string; items: { name: View; icon: string }[] }[] = [
  { label: "WORKSPACE", items: [{ name: "Overview", icon: "grid" }, { name: "Transactions", icon: "list" }] },
  { label: "PAYMENTS", items: [{ name: "Transfers", icon: "transfer" }, { name: "Payees", icon: "users" }] },
  { label: "MANAGE", items: [{ name: "Cards", icon: "card" }, { name: "Statements", icon: "file" }, { name: "Team", icon: "team" }] },
];
const categories = ["all", "Revenue", "Software", "Payroll", "Transfer", "Office", "Travel", "Contractors", "Rent", "Interest", "Insurance"];
const teamMembers = [
  { name: "Alex Morgan", role: "Account owner", email: "alex@acme.example", initials: "AM", access: "Admin" },
  { name: "Jordan Lee", role: "Product lead", email: "jordan@acme.example", initials: "JL", access: "Member" },
  { name: "Taylor Reed", role: "Finance", email: "taylor@acme.example", initials: "TR", access: "Member" },
];

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "Something went wrong. Please try again.");
  return payload.data as T;
}
const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(value);
const shortDate = (value: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(value));
const fullDate = (value: string) => new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date(value));

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, string> = {
    grid: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
    list: "M9 6h11 M9 12h11 M9 18h11 M4 6h.01 M4 12h.01 M4 18h.01",
    transfer: "M7 7h13l-3-3 M17 17H4l3 3 M20 7l-3 3 M4 17l3-3",
    users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
    card: "M2 7h20 M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M6 16h4",
    file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h8",
    team: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M16 11l2 2 4-4",
    search: "m21 21-4.35-4.35 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0z",
    bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4",
    plus: "M12 5v14 M5 12h14",
    arrow: "M5 12h14 M13 6l6 6-6 6",
    down: "M7 10l5 5 5-5",
    download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3",
    lock: "M5 11h14v10H5z M8 11V7a4 4 0 1 1 8 0v4",
    dots: "M5 12h.01 M12 12h.01 M19 12h.01",
    close: "M18 6 6 18 M6 6l12 12",
    check: "M20 6 9 17l-5-5",
    edit: "M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z",
    refresh: "M20 7v5h-5 M4 17v-5h5 M5.6 9a7 7 0 0 1 11.6-2L20 12 M4 12l2.8 5a7 7 0 0 0 11.6-2",
    shield: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z M9 12l2 2 4-4",
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.grid} /></svg>;
}

export default function Home() {
  const [view, setView] = useState<View>("Overview");
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [modal, setModal] = useState<Modal>(null);
  const [editingRecipient, setEditingRecipient] = useState<Recipient | null>(null);
  const [editingStatement, setEditingStatement] = useState<Statement | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [detailCategory, setDetailCategory] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [busy, setBusy] = useState(false);
  const [transferForm, setTransferForm] = useState({ fromAccount: "checking", toAccount: "savings", amount: "", memo: "" });
  const [recipientForm, setRecipientForm] = useState({ name: "", company: "", accountLabel: "", email: "" });
  const [cardForm, setCardForm] = useState({ holder: "", label: "", kind: "Virtual", spendLimit: "2500" });
  const [statementTitle, setStatementTitle] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try { setDashboard(await api<Dashboard>("/api/dashboard")); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to load the dashboard."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => { void refresh(); }, 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ q: search, category });
      api<Transaction[]>("/api/transactions?" + params.toString()).then((rows) => {
        setDashboard((current) => current ? { ...current, transactions: rows } : current);
      }).catch((err) => setError(err instanceof Error ? err.message : "Unable to search transactions."));
    }, 240);
    return () => window.clearTimeout(timer);
  }, [search, category]);

  const accounts = dashboard?.accounts ?? EMPTY_ACCOUNTS;
  const transactions = dashboard?.transactions ?? EMPTY_TRANSACTIONS;
  const recipients = dashboard?.recipients ?? EMPTY_RECIPIENTS;
  const cards = dashboard?.cards ?? EMPTY_CARDS;
  const statements = dashboard?.statements ?? EMPTY_STATEMENTS;
  const totalBalance = useMemo(() => accounts.reduce((sum, account) => sum + account.balance, 0), [accounts]);
  const accountFor = (key: string) => accounts.find((account) => account.key === key)?.name || key;

  const notify = (message: string) => { setNotice(message); window.setTimeout(() => setNotice(""), 4200); };
  const openNewRecipient = (recipient?: Recipient) => {
    setEditingRecipient(recipient || null);
    setRecipientForm(recipient ? { name: recipient.name, company: recipient.company, accountLabel: recipient.accountLabel, email: recipient.email } : { name: "", company: "", accountLabel: "", email: "" });
    setModal("recipient");
  };
  const openStatement = (statement: Statement) => { setEditingStatement(statement); setStatementTitle(statement.title); setModal("statement"); };
  const openTransaction = async (transaction: Transaction) => {
    try { const result = await api<{ transaction: Transaction; account: Account | null }>("/api/transactions/" + transaction._id); setDetailCategory(result.transaction.category); setSelectedTransaction(result.transaction); }
    catch (err) { notify(err instanceof Error ? err.message : "Unable to load transaction details."); }
  };
  const saveTransactionCategory = async () => {
    if (!selectedTransaction) return;
    setBusy(true);
    try {
      const updated = await api<Transaction>("/api/transactions/" + selectedTransaction._id, { method: "PATCH", body: JSON.stringify({ category: detailCategory }) });
      setSelectedTransaction(updated);
      const params = new URLSearchParams({ q: search, category });
      const rows = await api<Transaction[]>("/api/transactions?" + params.toString());
      setDashboard((current) => current ? { ...current, transactions: rows } : current);
      notify("Transaction category updated.");
    } catch (err) { notify(err instanceof Error ? err.message : "Could not update transaction category."); }
    finally { setBusy(false); }
  };
  const closeModal = () => { setModal(null); setEditingRecipient(null); setEditingStatement(null); };

  async function submitTransfer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    try {
      const result = await api<{ reference: string; from: string; to: string }>("/api/transfers", { method: "POST", body: JSON.stringify({ ...transferForm, amount: Number(transferForm.amount) }) });
      closeModal(); await refresh(); notify("Demo transfer recorded between " + result.from + " and " + result.to + ". No money moved."); setTransferForm({ ...transferForm, amount: "", memo: "" });
    } catch (err) { notify(err instanceof Error ? err.message : "Transfer could not be completed."); }
    finally { setBusy(false); }
  }
  async function submitRecipient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    try {
      await api<Recipient>(editingRecipient ? "/api/recipients/" + editingRecipient._id : "/api/recipients", { method: editingRecipient ? "PATCH" : "POST", body: JSON.stringify(recipientForm) });
      closeModal(); await refresh(); notify(editingRecipient ? "Payee details updated." : "Payee added to your demo list.");
    } catch (err) { notify(err instanceof Error ? err.message : "Could not save payee."); }
    finally { setBusy(false); }
  }
  async function removeRecipient(recipient: Recipient) {
    if (!window.confirm("Remove " + recipient.name + " from demo payees?")) return;
    try { await api("/api/recipients/" + recipient._id, { method: "DELETE" }); await refresh(); notify("Payee removed."); } catch (err) { notify(err instanceof Error ? err.message : "Could not remove payee."); }
  }
  async function submitCard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    try {
      await api<DemoCard>("/api/cards", { method: "POST", body: JSON.stringify({ ...cardForm, spendLimit: Number(cardForm.spendLimit) }) });
      closeModal(); await refresh(); setCardForm({ holder: "", label: "", kind: "Virtual", spendLimit: "2500" }); notify("Demo card created. It is not connected to a payment network.");
    } catch (err) { notify(err instanceof Error ? err.message : "Could not create card."); }
    finally { setBusy(false); }
  }
  async function toggleCard(card: DemoCard) {
    try { await api("/api/cards/" + card._id, { method: "PATCH", body: JSON.stringify({ action: "toggle-freeze" }) }); await refresh(); notify(card.status === "Frozen" ? "Demo card unfrozen." : "Demo card frozen."); } catch (err) { notify(err instanceof Error ? err.message : "Could not update card."); }
  }
  async function removeCard(card: DemoCard) {
    if (!window.confirm("Delete demo card ending in " + card.lastFour + "?")) return;
    try { await api("/api/cards/" + card._id, { method: "DELETE" }); await refresh(); notify("Demo card deleted."); } catch (err) { notify(err instanceof Error ? err.message : "Could not delete card."); }
  }
  async function submitStatement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!editingStatement) return; setBusy(true);
    try { await api<Statement>("/api/statements/" + editingStatement._id, { method: "PATCH", body: JSON.stringify({ title: statementTitle }) }); closeModal(); await refresh(); notify("Statement label updated."); }
    catch (err) { notify(err instanceof Error ? err.message : "Could not rename statement."); } finally { setBusy(false); }
  }
  const startTransfer = () => { setView("Transfers"); setModal("transfer"); };
  const chooseView = (next: View) => { setView(next); setMobileNav(false); setSelectedTransaction(null); };

  const transactionTable = (rows: Transaction[], compact = false) => (
    <div className="table-scroll"><table className="transaction-table"><thead><tr><th>Transaction</th><th>Category</th><th>Date</th><th>Account</th><th className="align-right">Amount</th></tr></thead><tbody>
      {rows.length ? rows.slice(0, compact ? 6 : 200).map((transaction) => <tr key={transaction._id} onClick={() => void openTransaction(transaction)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") void openTransaction(transaction); }}>
        <td><div className="transaction-name"><span className={"merchant-avatar avatar-" + transaction.category.toLowerCase().replace(/[^a-z]/g, "")}>{transaction.merchant.slice(0, 1).toUpperCase()}</span><span><strong>{transaction.description}</strong><small>{transaction.merchant}{transaction.simulated ? " · Simulated" : ""}</small></span></div></td>
        <td><span className="category-pill">{transaction.category}</span></td><td className="date-cell">{shortDate(transaction.date)}</td><td className="date-cell">{accountFor(transaction.accountKey)}</td>
        <td className={"align-right amount " + (transaction.direction === "in" ? "amount-in" : "")}>{transaction.direction === "in" ? "+" : "−"}{money(transaction.amount)}</td>
      </tr>) : <tr><td colSpan={5}><div className="empty-inline">No transactions match these filters.</div></td></tr>}
    </tbody></table></div>
  );

  const pageHeading = () => {
    const subtitles: Record<View, string> = {
      Overview: "Here’s what’s happening with your business finances.",
      Transfers: "Move funds between your demo accounts. No money moves in this reference app.",
      Payees: "Manage saved recipients for your team’s payment workflows.",
      Cards: "Manage demo cards and spending controls. Cards are not connected to a network.",
      Transactions: "Review, search, and categorize account activity.",
      Statements: "Your monthly account statements and downloadable demo exports.",
      Team: "Control how your team interacts with this demo workspace.",
    };
    const canCreate = view === "Transfers" || view === "Payees" || view === "Cards";
    return <div className="page-heading"><div><div className="eyebrow">ACME STUDIO <span className="eyebrow-dot">/</span> {view.toUpperCase()}</div><h1>{view === "Overview" ? "Good afternoon, Alex" : view}</h1><p>{subtitles[view]}</p></div><div className="heading-actions">{canCreate && <button className="button button-primary" onClick={() => view === "Transfers" ? setModal("transfer") : view === "Payees" ? openNewRecipient() : setModal("card")}><Icon name="plus" size={16} />{view === "Transfers" ? "New transfer" : view === "Payees" ? "Add payee" : "Create card"}</button>}</div></div>;
  };

  return (
    <div className="app-shell">
      <aside className={"sidebar " + (mobileNav ? "sidebar-open" : "")}>
        <div className="brand"><div className="brand-mark"><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 2.8 27.1 15 15 27.2 2.9 15 15 2.8Z" fill="none" stroke="currentColor" strokeWidth="2.3"/><path d="M9.6 15h10.8M15 9.6v10.8" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"/></svg></div><div><span className="brand-name">mercury</span><span className="brand-subtitle">REFERENCE</span></div><button className="icon-button sidebar-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><Icon name="close" /></button></div>
        <button className="workspace-switch"><span className="workspace-avatar">A</span><span className="workspace-copy"><strong>Acme Studio</strong><small>Business account</small></span><Icon name="down" size={16} /></button>
        <div className="nav-stack">{navGroups.map((group) => <div className="nav-group" key={group.label}><div className="nav-label">{group.label}</div>{group.items.map((item) => <button key={item.name} className={"nav-item " + (view === item.name ? "nav-active" : "")} onClick={() => chooseView(item.name)}><Icon name={item.icon} size={17} /><span>{item.name}</span>{item.name === "Transactions" && <span className="nav-count">{transactions.length}</span>}</button>)}</div>)}</div>
        <div className="sidebar-bottom"><div className="help-card"><span className="help-icon"><Icon name="shield" size={17} /></span><div><strong>Demo workspace</strong><small>Sample data only</small></div><span className="status-dot" /></div><div className="profile-row"><div className="avatar avatar-profile">AM</div><div className="profile-copy"><strong>Alex Morgan</strong><small>Owner · Admin</small></div><button className="icon-button" aria-label="Profile options"><Icon name="dots" /></button></div></div>
      </aside>
      {mobileNav && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <main className="main-area">
        <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Icon name="grid" /></button><div className="breadcrumb"><span>Acme Studio</span><span className="breadcrumb-sep">/</span><strong>{view}</strong></div></div><div className="topbar-right"><span className="demo-chip"><span className="pulse-dot" />Demo environment</span><button className="icon-button notification-button" aria-label="Notifications"><Icon name="bell" /></button><div className="avatar avatar-top">AM</div></div></header>
        <section className="content-area">{pageHeading()}
          {error && <div className="alert alert-error"><span><Icon name="shield" size={17} /></span><div><strong>We couldn’t connect to your workspace</strong><p>{error}</p></div><button className="button button-small" onClick={() => void refresh()}><Icon name="refresh" size={15} /> Retry</button></div>}
          {notice && <div className="toast"><span className="toast-check"><Icon name="check" size={14} /></span>{notice}<button className="icon-button" onClick={() => setNotice("")} aria-label="Dismiss message"><Icon name="close" size={15} /></button></div>}
          {loading && !dashboard ? <div className="loading-card"><span className="spinner" /> Loading demo workspace…</div> : null}

          {view === "Overview" && dashboard && <div className="dashboard-view">
            <section className="balance-hero"><div className="hero-topline"><div><span className="hero-label">TOTAL ACCOUNT BALANCE <span className="hero-info">i</span></span><div className="hero-value">{money(totalBalance)}</div><div className="hero-caption"><span className="hero-trend">↗ 8.2%</span> vs. previous month <span className="hero-separator">·</span> Updated just now</div></div><button className="hero-select" onClick={() => chooseView("Statements")}>All accounts <Icon name="down" size={15} /></button></div><div className="hero-bottom"><div className="hero-chart" aria-label="Balance trend over the last six months"><div className="chart-grid"><span>$700k</span><span>$500k</span><span>$300k</span><span>$100k</span></div><svg viewBox="0 0 680 110" preserveAspectRatio="none" role="img" aria-label="Account balance trending upward"><defs><linearGradient id="balanceFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#66a8ff" stopOpacity=".23"/><stop offset="1" stopColor="#66a8ff" stopOpacity="0"/></linearGradient></defs><path d="M0 82 C45 75 55 88 100 68 S150 72 198 61 S260 70 308 47 S360 56 408 43 S462 52 510 30 S565 43 610 18 S650 24 680 9 L680 110 L0 110Z" fill="url(#balanceFill)"/><path d="M0 82 C45 75 55 88 100 68 S150 72 198 61 S260 70 308 47 S360 56 408 43 S462 52 510 30 S565 43 610 18 S650 24 680 9" fill="none" stroke="#80b6ff" strokeWidth="2.4" vectorEffect="non-scaling-stroke"/></svg><div className="chart-months"><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span></div></div><div className="hero-actions"><button className="button button-white" onClick={startTransfer}><Icon name="transfer" size={16} /> Transfer</button><button className="button button-outline-light" onClick={() => chooseView("Statements")}><Icon name="file" size={16} /> Statements</button></div></div><div className="hero-orb hero-orb-one"/><div className="hero-orb hero-orb-two"/></section>
            <div className="section-title-row"><div><h2>Your accounts</h2><p>Three accounts · USD</p></div><button className="text-button" onClick={() => chooseView("Statements")}>View statements <Icon name="arrow" size={14} /></button></div>
            <section className="account-grid">{accounts.map((account) => <button className="account-card" key={account.key} onClick={() => { setView("Transactions"); setSearch(""); setCategory("all"); }}><div className="account-card-top"><span className={"account-icon tint-" + account.tint}>{account.type === "checking" ? <Icon name="grid" size={17} /> : account.type === "savings" ? <Icon name="shield" size={17} /> : <Icon name="arrow" size={17} />}</span><span className="account-status"><span className="status-dot" />{account.status}</span></div><div className="account-name">{account.name}</div><div className="account-number">{account.number} <span>USD</span></div><div className="account-balance">{money(account.balance)}</div><div className="account-card-foot"><span>{account.type === "checking" ? "Operating" : account.type === "savings" ? "Reserve" : "Demo only"}</span><span className="account-arrow"><Icon name="arrow" size={15} /></span></div></button>)}</section>
            <div className="overview-columns"><section className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Your latest account transactions</p></div><button className="text-button" onClick={() => chooseView("Transactions")}>View all <Icon name="arrow" size={14} /></button></div>{transactionTable(transactions, true)}</section><aside className="panel quick-panel"><div className="panel-heading"><div><h2>Quick access</h2><p>Tools for your business</p></div></div><button className="quick-link" onClick={startTransfer}><span className="quick-icon quick-blue"><Icon name="transfer" size={17} /></span><span><strong>Make a transfer</strong><small>Between demo accounts</small></span><Icon name="arrow" size={15} /></button><button className="quick-link" onClick={() => openNewRecipient()}><span className="quick-icon quick-peach"><Icon name="users" size={17} /></span><span><strong>Add a payee</strong><small>Manage your recipients</small></span><Icon name="arrow" size={15} /></button><button className="quick-link" onClick={() => chooseView("Cards")}><span className="quick-icon quick-violet"><Icon name="card" size={17} /></span><span><strong>Manage cards</strong><small>{cards.filter((card) => card.status === "Active").length} active demo cards</small></span><Icon name="arrow" size={15} /></button><div className="quick-divider"/><div className="mini-note"><span className="mini-note-icon"><Icon name="shield" size={15} /></span><p><strong>Built for your peace of mind</strong><br/>Demo records only. No real accounts or payment rails are connected.</p></div></aside></div>
          </div>}

          {view === "Transfers" && dashboard && <div className="content-grid"><section className="panel form-panel"><div className="panel-heading"><div><h2>Internal transfer</h2><p>Move funds between your Mercury demo accounts</p></div><span className="demo-mini-pill">SIMULATED</span></div><div className="notice-banner"><span><Icon name="shield" size={18}/></span><p><strong>Demo only</strong> — this updates fictional balances in the local database. No real money is moved.</p></div><form className="form-stack" onSubmit={submitTransfer}><label>From account<select required value={transferForm.fromAccount} onChange={(event) => setTransferForm({ ...transferForm, fromAccount: event.target.value })}>{accounts.map((account) => <option key={account.key} value={account.key}>{account.name} · {money(account.balance)}</option>)}</select></label><div className="available-row"><span>Available balance</span><strong>{money(accounts.find((item) => item.key === transferForm.fromAccount)?.balance || 0)}</strong></div><div className="transfer-route-icon"><span><Icon name="down" size={17}/></span></div><label>To account<select required value={transferForm.toAccount} onChange={(event) => setTransferForm({ ...transferForm, toAccount: event.target.value })}>{accounts.filter((account) => account.key !== transferForm.fromAccount).map((account) => <option key={account.key} value={account.key}>{account.name}</option>)}</select></label><label>Amount<div className="amount-input"><span>$</span><input type="number" min="0.01" step="0.01" placeholder="0.00" required value={transferForm.amount} onChange={(event) => setTransferForm({ ...transferForm, amount: event.target.value })}/><span>USD</span></div></label><label>Memo <span className="optional">Optional</span><input type="text" maxLength={80} placeholder="What’s this transfer for?" value={transferForm.memo} onChange={(event) => setTransferForm({ ...transferForm, memo: event.target.value })}/></label><button type="submit" className="button button-primary button-wide" disabled={busy}>{busy ? "Processing demo transfer…" : "Simulate transfer"}<Icon name="arrow" size={16}/></button><p className="form-footnote"><Icon name="lock" size={13}/> Simulated locally. No bank details, verification, ACH, or wire transfers.</p></form></section><aside className="panel side-panel"><div className="panel-heading"><div><h2>Recent transfers</h2><p>Internal activity from all accounts</p></div></div>{transactions.filter((transaction) => transaction.category === "Transfer").slice(0, 6).map((transaction) => <button className="transfer-row" key={transaction._id} onClick={() => void openTransaction(transaction)}><span className="transfer-row-icon"><Icon name="transfer" size={16}/></span><span className="transfer-row-copy"><strong>{transaction.description}</strong><small>{shortDate(transaction.date)} · {accountFor(transaction.accountKey)}</small></span><span className={"amount " + (transaction.direction === "in" ? "amount-in" : "")}>{transaction.direction === "in" ? "+" : "−"}{money(transaction.amount)}</span></button>)}</aside></div>}

          {view === "Payees" && dashboard && <section className="panel full-panel"><div className="panel-heading"><div><h2>Saved payees</h2><p>{recipients.length} recipients · fictional details for this demo</p></div><button className="button button-primary" onClick={() => openNewRecipient()}><Icon name="plus" size={16}/> Add payee</button></div><div className="payee-grid">{recipients.map((recipient, index) => <article className="payee-card" key={recipient._id}><div className="payee-card-top"><div className={"avatar avatar-payee payee-tone-" + (index % 5)}>{recipient.initials || recipient.name.slice(0, 2).toUpperCase()}</div><button className="icon-button" aria-label={"Options for " + recipient.name} onClick={() => openNewRecipient(recipient)}><Icon name="edit" size={16}/></button></div><h3>{recipient.name}</h3><p>{recipient.company}</p><div className="payee-account"><span className="account-mini-icon"><Icon name="card" size={15}/></span><span>{recipient.accountLabel}</span></div><div className="payee-email">{recipient.email || "No email added"}</div><div className="payee-actions"><button className="button button-small" onClick={() => openNewRecipient(recipient)}><Icon name="edit" size={14}/> Edit</button><button className="button button-small button-danger-quiet" onClick={() => void removeRecipient(recipient)}>Remove</button></div></article>)}</div>{recipients.length === 0 && <div className="empty-state">No payees yet. Add a demo payee to get started.</div>}</section>}

          {view === "Cards" && dashboard && <><div className="cards-intro"><div className="notice-banner"><span><Icon name="shield" size={18}/></span><p><strong>All cards shown are demo records.</strong> They are not issued, connected to a payment network, or usable for purchases.</p></div><button className="button button-primary" onClick={() => setModal("card")}><Icon name="plus" size={16}/> Create demo card</button></div><section className="cards-grid">{cards.map((card, index) => <article className={"card-record " + (card.status === "Frozen" ? "card-frozen" : "")} key={card._id}><div className={"demo-card-visual card-gradient-" + (index % 3)}><div className="demo-card-top"><span className="card-brand-mark">m<span>ercury</span></span><span className="demo-card-chip">DEMO</span></div><div className="card-chip-art"><span/><span/><span/><span/></div><div className="card-number">•••• &nbsp;•••• &nbsp;•••• &nbsp;{card.lastFour}</div><div className="demo-card-bottom"><div><small>CARDHOLDER</small><strong>{card.holder}</strong></div><div><small>TYPE</small><strong>{card.kind.toUpperCase()}</strong></div><span className="card-contactless">)))</span></div>{card.status === "Frozen" && <div className="frozen-overlay"><Icon name="lock" size={16}/> FROZEN</div>}</div><div className="card-details"><div className="card-details-heading"><div><span className="card-label">{card.label}</span><span className={"status-tag " + (card.status === "Frozen" ? "status-frozen" : "")}>{card.status}</span></div><button className="icon-button" aria-label="Card options" onClick={() => void removeCard(card)}><Icon name="dots"/></button></div><div className="spend-row"><div><span>Monthly spend</span><strong>{money(card.spentThisMonth)} <small>of {money(card.spendLimit)}</small></strong></div><div className="spend-progress"><span style={{ width: Math.min(100, card.spentThisMonth / card.spendLimit * 100) + "%" }}/></div></div><div className="card-actions"><button className="button button-small" onClick={() => void toggleCard(card)}><Icon name={card.status === "Frozen" ? "refresh" : "lock"} size={14}/>{card.status === "Frozen" ? "Unfreeze" : "Freeze"}</button><button className="button button-small button-danger-quiet" onClick={() => void removeCard(card)}>Delete</button></div></div></article>)}</section>{cards.length === 0 && <div className="empty-state">No demo cards yet. Create one to explore card controls.</div>}</>}

          {view === "Transactions" && dashboard && <section className="panel full-panel"><div className="panel-heading transactions-heading"><div><h2>All transactions</h2><p>{transactions.length} matching items · activity across all accounts</p></div><div className="table-filters"><label className="search-box"><Icon name="search" size={16}/><input aria-label="Search transactions" placeholder="Search transactions" value={search} onChange={(event) => setSearch(event.target.value)}/>{search && <button onClick={() => setSearch("")} aria-label="Clear search"><Icon name="close" size={14}/></button>}</label><select aria-label="Filter by category" className="filter-select" value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item} value={item}>{item === "all" ? "All categories" : item}</option>)}</select></div></div>{transactionTable(transactions)}</section>}

          {view === "Statements" && dashboard && <section className="panel full-panel"><div className="panel-heading"><div><h2>Statements</h2><p>Monthly statements generated from sample activity data</p></div><span className="demo-mini-pill">DEMO EXPORTS</span></div><div className="table-scroll"><table className="statement-table"><thead><tr><th>Statement</th><th>Account</th><th>Period</th><th>Created</th><th>File size</th><th className="align-right">Actions</th></tr></thead><tbody>{statements.map((statement) => <tr key={statement._id}><td><div className="statement-name"><span className="statement-icon"><Icon name="file" size={17}/></span><span><strong>{statement.title}</strong><small><span className="status-dot"/> {statement.status}</small></span></div></td><td>{accountFor(statement.accountKey)}</td><td>{statement.period}</td><td>{shortDate(statement.date)}</td><td>{statement.size}</td><td className="align-right"><div className="statement-actions"><button className="icon-button" onClick={() => openStatement(statement)} aria-label="Rename statement"><Icon name="edit" size={16}/></button><a className="icon-button" href={"/api/statements/" + statement._id + "/download"} aria-label="Download demo statement"><Icon name="download" size={16}/></a></div></td></tr>)}</tbody></table></div>{statements.length === 0 && <div className="empty-state">No statement metadata available.</div>}<div className="statement-footnote"><Icon name="shield" size={15}/> Exports contain only fictional sample data and are not official financial statements.</div></section>}

          {view === "Team" && <div className="team-layout"><section className="panel full-panel"><div className="panel-heading"><div><h2>Workspace members</h2><p>Access roster for the Acme Studio demo workspace</p></div><button className="button button-primary" onClick={() => notify("Invitations are not enabled in this local demo.")}><Icon name="plus" size={16}/> Invite member</button></div><div className="table-scroll"><table className="team-table"><thead><tr><th>Member</th><th>Role</th><th>Access level</th><th>Status</th></tr></thead><tbody>{teamMembers.map((member) => <tr key={member.email}><td><div className="team-member"><div className="avatar avatar-payee">{member.initials}</div><span><strong>{member.name}</strong><small>{member.email}</small></span></div></td><td>{member.role}</td><td><span className={"access-tag " + (member.access === "Admin" ? "access-admin" : "")}>{member.access}</span></td><td><span className="active-member"><span className="status-dot"/>Active</span></td></tr>)}</tbody></table></div></section><aside className="panel access-panel"><div className="access-icon"><Icon name="shield" size={20}/></div><h3>Access & permissions</h3><p>Team roles here are illustrative. This reference app has no authentication and does not enforce account access.</p><div className="permission-row"><span>Account owner</span><strong>Full access</strong></div><div className="permission-row"><span>Member</span><strong>View & manage</strong></div><div className="permission-row"><span>Invitations</span><strong>Demo only</strong></div></aside></div>}
          <footer className="app-footer"><span>Mercury Reference <span className="footer-sep">·</span> Fictional sample workspace</span><span><Icon name="shield" size={13}/> Not a financial institution</span></footer>
        </section>
      </main>

      {modal && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-heading"><div><span className="eyebrow">ACME STUDIO · DEMO</span><h2 id="modal-title">{modal === "transfer" ? "New internal transfer" : modal === "recipient" ? (editingRecipient ? "Edit payee" : "Add a payee") : modal === "card" ? "Create a demo card" : "Rename statement"}</h2></div><button className="icon-button" onClick={closeModal} aria-label="Close modal"><Icon name="close"/></button></div>
        {modal === "transfer" && <form className="form-stack modal-form" onSubmit={submitTransfer}><div className="notice-banner"><span><Icon name="shield" size={17}/></span><p>This transfer only changes local sample balances. No money moves.</p></div><label>From account<select value={transferForm.fromAccount} onChange={(event) => setTransferForm({ ...transferForm, fromAccount: event.target.value })}>{accounts.map((account) => <option key={account.key} value={account.key}>{account.name} · {money(account.balance)}</option>)}</select></label><label>To account<select value={transferForm.toAccount} onChange={(event) => setTransferForm({ ...transferForm, toAccount: event.target.value })}>{accounts.filter((account) => account.key !== transferForm.fromAccount).map((account) => <option key={account.key} value={account.key}>{account.name}</option>)}</select></label><label>Amount<div className="amount-input"><span>$</span><input type="number" min="0.01" step="0.01" placeholder="0.00" required value={transferForm.amount} onChange={(event) => setTransferForm({ ...transferForm, amount: event.target.value })}/><span>USD</span></div></label><label>Memo <span className="optional">Optional</span><input maxLength={80} placeholder="Internal transfer" value={transferForm.memo} onChange={(event) => setTransferForm({ ...transferForm, memo: event.target.value })}/></label><div className="modal-actions"><button className="button" type="button" onClick={closeModal}>Cancel</button><button className="button button-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Transfer demo funds"}</button></div></form>}
        {modal === "recipient" && <form className="form-stack modal-form" onSubmit={submitRecipient}><p className="modal-subtext">Saved recipient details are fictional and are not used to send payments.</p><label>Recipient name<input required minLength={2} maxLength={80} placeholder="e.g. Northstar Studio" value={recipientForm.name} onChange={(event) => setRecipientForm({ ...recipientForm, name: event.target.value })}/></label><label>Company / relationship<input maxLength={80} placeholder="e.g. Design partner" value={recipientForm.company} onChange={(event) => setRecipientForm({ ...recipientForm, company: event.target.value })}/></label><label>Account label<input required minLength={4} maxLength={40} placeholder="Business •• 1234" value={recipientForm.accountLabel} onChange={(event) => setRecipientForm({ ...recipientForm, accountLabel: event.target.value })}/></label><label>Email <span className="optional">Optional</span><input type="email" placeholder="name@example.test" value={recipientForm.email} onChange={(event) => setRecipientForm({ ...recipientForm, email: event.target.value })}/></label><div className="modal-actions"><button className="button" type="button" onClick={closeModal}>Cancel</button><button className="button button-primary" type="submit" disabled={busy}>{busy ? "Saving…" : editingRecipient ? "Save changes" : "Add payee"}</button></div></form>}
        {modal === "card" && <form className="form-stack modal-form" onSubmit={submitCard}><div className="notice-banner"><span><Icon name="shield" size={17}/></span><p>Demo display record only. Not a real or network-enabled card.</p></div><label>Cardholder<input required minLength={2} maxLength={80} placeholder="Full name" value={cardForm.holder} onChange={(event) => setCardForm({ ...cardForm, holder: event.target.value })}/></label><label>Card label<input required minLength={2} maxLength={40} placeholder="e.g. Marketing · Software" value={cardForm.label} onChange={(event) => setCardForm({ ...cardForm, label: event.target.value })}/></label><label>Card type<select value={cardForm.kind} onChange={(event) => setCardForm({ ...cardForm, kind: event.target.value })}><option>Virtual</option><option>Physical</option></select></label><label>Monthly demo spend limit<div className="amount-input"><span>$</span><input type="number" min="1" max="100000" step="1" required value={cardForm.spendLimit} onChange={(event) => setCardForm({ ...cardForm, spendLimit: event.target.value })}/><span>USD</span></div></label><div className="modal-actions"><button className="button" type="button" onClick={closeModal}>Cancel</button><button className="button button-primary" type="submit" disabled={busy}>{busy ? "Creating…" : "Create demo card"}</button></div></form>}
        {modal === "statement" && <form className="form-stack modal-form" onSubmit={submitStatement}><p className="modal-subtext">Rename local statement metadata; the downloadable file stays a demo CSV.</p><label>Statement name<input required minLength={3} maxLength={80} value={statementTitle} onChange={(event) => setStatementTitle(event.target.value)}/></label><div className="modal-actions"><button className="button" type="button" onClick={closeModal}>Cancel</button><button className="button button-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Save name"}</button></div></form>}
      </section></div>}
      {selectedTransaction && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedTransaction(null); }}><section className="modal-card detail-modal" role="dialog" aria-modal="true" aria-labelledby="transaction-detail-title"><div className="modal-heading"><div><span className="eyebrow">TRANSACTION DETAILS</span><h2 id="transaction-detail-title">{selectedTransaction.description}</h2></div><button className="icon-button" onClick={() => setSelectedTransaction(null)} aria-label="Close details"><Icon name="close"/></button></div><div className="detail-amount"><span>{selectedTransaction.direction === "in" ? "Money in" : "Money out"}</span><strong className={selectedTransaction.direction === "in" ? "amount-in" : ""}>{selectedTransaction.direction === "in" ? "+" : "−"}{money(selectedTransaction.amount)}</strong></div><div className="detail-list"><div><span>Merchant / sender</span><strong>{selectedTransaction.merchant}</strong></div><div><span>Account</span><strong>{accountFor(selectedTransaction.accountKey)}</strong></div><div className="detail-category-row"><span>Category</span><div className="detail-category-control"><select aria-label="Transaction category" value={detailCategory} onChange={(event) => setDetailCategory(event.target.value)}>{categories.filter((item) => item !== "all").map((item) => <option key={item} value={item}>{item}</option>)}</select>{detailCategory !== selectedTransaction.category && <button className="button button-small" disabled={busy} onClick={() => void saveTransactionCategory()}>{busy ? "Saving…" : "Save category"}</button>}</div></div><div><span>Date</span><strong>{fullDate(selectedTransaction.date)}</strong></div><div><span>Status</span><strong><span className="status-dot"/> {selectedTransaction.status}</strong></div><div><span>Reference</span><strong className="reference-code">{selectedTransaction.reference}</strong></div><div><span>Type</span><strong>{selectedTransaction.simulated ? "Simulated internal transfer" : "Sample activity"}</strong></div></div><div className="modal-actions"><button className="button button-wide" onClick={() => setSelectedTransaction(null)}>Done</button></div></section></div>}
    </div>
  );
}
