import { useEffect, useState } from 'react'
import type { CSSProperties, FormEvent, ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from './supabaseClient'
import { AuthScreen } from './components/AuthScreen'

type IconName = 'grid' | 'wallet' | 'trend' | 'target' | 'cart' | 'calendar' | 'chevron' | 'plus' | 'arrow' | 'bell' | 'search' | 'download' | 'close' | 'check' | 'leaf' | 'food' | 'car' | 'bag' | 'bolt' | 'heart' | 'book' | 'play' | 'piggy' | 'help' | 'logout'
function Icon({ name, size = 20, ...props }: { name: IconName; size?: number; className?: string; style?: CSSProperties }) {
  const paths: Record<IconName, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    wallet: <><path d="M20 8V5a2 2 0 0 0-2-2L5 6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h15V8H5a2 2 0 0 1 0-4" /><path d="M20 12h-5v5h5m-3-2.5h.01" /></>,
    trend: <><path d="m3 16 6-6 4 4 8-10m-6 0h6v6M3 21h18" /></>,
    target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
    cart: <><path d="M2 3h3l3 12h11l3-8H6M8 18h11" /><circle cx="9" cy="21" r="1" /><circle cx="18" cy="21" r="1" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4m10-4v4M3 11h18m-13 4h.01m4 0h.01m4 0h.01" /></>,
    chevron: <path d="m9 5 7 7-7 7" />,
    plus: <path d="M12 5v14M5 12h14" />,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-12 9h12m-8 4h4" /></>,
    search: <><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" /></>,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    check: <path d="m5 12 4 4L19 6" />,
    leaf: <><path d="M20 3C10 2 2 7 5 15c8 5 16-3 15-12ZM3 21 15 9" /></>,
    food: <><path d="M5 3v6m4-6v6M3 3v6a4 4 0 0 0 8 0V3M7 13v8M20 21V3c-5 3-5 10 0 10" /></>,
    car: <><path d="m5 6-3 7v6h3v-3h14v3h3v-6l-3-7ZM2 12h20M6 14h1m10 0h1" /></>,
    bag: <><rect x="4" y="7" width="16" height="14" rx="2" /><path d="M8 8V6a4 4 0 0 1 8 0v2" /></>,
    bolt: <path d="M13 2 4 14h7l-1 8 10-13h-7Z" />,
    heart: <path d="M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-5 5 2 11 8 16 6-5 13-11 8-16Z" />,
    book: <><path d="M12 5C8 2 3 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-2-1-7-2-10 1v16" /></>,
    play: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="m10 8 6 4-6 4Z" /></>,
    piggy: <><path d="M6 8 4 4l6 2c7-3 12 2 11 8l-3 4v3h-3v-2H9v2H6v-4l-3-2H1v-5h4m5-1h5m2 3h.01" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3h.01" /></>,
    logout: <><path d="M9 3H3v18h6m5-14 5 5-5 5m-7-5h14" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" {...props}>{paths[name]}</svg>
}

type Transaction = { id: string | number; date: string; name: string; category: string; amount: number; kind: 'expense' | 'saving'; isRollover?: boolean }
const categories = ['Grocery', 'Food', 'Transportation', 'Shopping', 'Electricity and Bills', 'Entertainment', 'Healthcare', 'Education', 'Others']
const categoryIcons: Record<string, IconName> = { Grocery: 'cart', Food: 'food', Transportation: 'car', Shopping: 'bag', 'Electricity and Bills': 'bolt', Entertainment: 'play', Healthcare: 'heart', Education: 'book', Others: 'wallet', 'SIP investments': 'trend', 'Piggy bank': 'piggy', 'Other savings': 'wallet' }
const now = new Date()
const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const todayKey = dateKey(now)
const monthKey = (d: Date) => dateKey(d).slice(0, 7)
const money = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
const monthName = (d: Date) => d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })

function getLastWorkingDay(year: number, monthIndex: number): Date {
  const d = new Date(year, monthIndex + 1, 0)
  const day = d.getDay()
  if (day === 0) d.setDate(d.getDate() - 2)
  else if (day === 6) d.setDate(d.getDate() - 1)
  return d
}

// If credited on/after the last working day of a month, it funds the next month's budget cycle
function targetBudgetMonthKey(creditDate: Date): string {
  const lwd = getLastWorkingDay(creditDate.getFullYear(), creditDate.getMonth())
  if (dateKey(creditDate) >= dateKey(lwd)) {
    return monthKey(new Date(creditDate.getFullYear(), creditDate.getMonth() + 1, 1))
  }
  return monthKey(creditDate)
}

function creditedInMonthLabel(budgetKey: string): string {
  const [y, m] = budgetKey.split('-').map(Number)
  const prevMonth = new Date(y, m - 2, 1)
  const lwd = getLastWorkingDay(prevMonth.getFullYear(), prevMonth.getMonth())
  return `Credited ${lwd.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
}

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [dataLoading, setDataLoading] = useState(false)

  const [month, setMonth] = useState(new Date(now.getFullYear(), now.getMonth(), 1))
  const [selected, setSelected] = useState(todayKey)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  // Keyed by the budget month it funds (e.g., '2026-12' for salary credited Nov 30, 2026)
  const [salaries, setSalaries] = useState<Record<string, number>>({})
  const [modal, setModal] = useState<'salary' | 'transactions' | 'help' | null>(null)
  const [salaryInput, setSalaryInput] = useState('')
  const [notice, setNotice] = useState('')
  const [notifications, setNotifications] = useState(false)
  const [activeNav, setActiveNav] = useState('Overview')
  const [history, setHistory] = useState(false)
  const [ledgerFilter, setLedgerFilter] = useState('')
  const [hovered, setHovered] = useState<number | null>(null)

  const key = monthKey(month)
  const monthly = transactions.filter(t => t.date.startsWith(key))
  const sum = (items: Transaction[]) => items.reduce((a, t) => a + t.amount, 0)
  const expenses = sum(monthly.filter(t => t.kind === 'expense'))
  // Monthly savings target tracks manual savings in that month (excluding auto rollovers)
  const manualMonthlySavings = sum(monthly.filter(t => t.kind === 'saving' && !t.isRollover))
  const grocery = sum(monthly.filter(t => t.category === 'Grocery'))
  const salary = salaries[key] || 0
  const target = salary * .2
  const groceryBudget = salary * .4
  const progress = target ? Math.min(manualMonthlySavings / target * 100, 100) : 0
  const remainingBudget = salary - expenses - manualMonthlySavings
  const totalAccumulatedSavings = sum(transactions.filter(t => t.kind === 'saving'))

  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const elapsedDays = key === monthKey(now) ? now.getDate() : month > now ? 0 : daysInMonth
  const dailyExpenses = Array.from({ length: daysInMonth }, (_, i) => sum(monthly.filter(t => t.kind === 'expense' && Number(t.date.slice(-2)) === i + 1)))
  const maxGraph = Math.max(3000, Math.ceil(Math.max(...dailyExpenses, 0) / 1000) * 1000)
  const graphY = (value: number) => 150 - value / maxGraph * 125
  const graphPoints = dailyExpenses.slice(0, Math.max(elapsedDays, 1)).map((v, i) => `${(i / Math.max(daysInMonth - 1, 1)) * 650},${graphY(v)}`)
  const selectedLabel = new Date(`${selected}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  const editable = selected === todayKey
  const notify = (message: string) => { setNotice(message); window.setTimeout(() => setNotice(''), 4000) }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setAuthLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setAuthLoading(false)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!user) {
      setTransactions([])
      setSalaries({})
      return
    }

    let cancelled = false
    async function loadAndRolloverUserData(activeUser: User) {
      setDataLoading(true)
      const [{ data: financeRows }, { data: journalRows }] = await Promise.all([
        supabase.from('monthly_finances').select('month_key, salary'),
        supabase.from('journal_entries').select('id, entry_date, title, amount, entry_type, note').order('entry_date', { ascending: true }).order('created_at', { ascending: true }),
      ])

      if (cancelled) return

      const salaryMap: Record<string, number> = {}
      for (const row of financeRows || []) {
        salaryMap[row.month_key] = Number(row.salary) || 0
      }

      const mapped: Transaction[] = (journalRows || []).map(row => {
        const isRollover = String(row.note || '').startsWith('rollover:')
        return {
          id: row.id,
          date: row.entry_date,
          name: row.title || 'Entry',
          category: isRollover ? 'Piggy bank' : (row.note || (row.entry_type === 'saving' ? 'Piggy bank' : 'Others')),
          amount: Number(row.amount) || 0,
          kind: row.entry_type === 'saving' ? 'saving' : 'expense',
          isRollover,
        }
      })

      // Automatically roll over positive leftover budget from completed past months into total savings
      const currentMonthStr = monthKey(now)
      const existingRolloverMonths = new Set(
        mapped.filter(t => t.isRollover).map(t => String(t.name).replace('Month-end rollover · ', ''))
      )

      const candidateMonths = Array.from(new Set([...Object.keys(salaryMap), ...mapped.map(t => t.date.slice(0, 7))]))
        .filter(mKey => mKey < currentMonthStr && !existingRolloverMonths.has(mKey))
        .sort()

      for (const pastKey of candidateMonths) {
        const pastSalary = salaryMap[pastKey] || 0
        const pastItems = mapped.filter(t => t.date.startsWith(pastKey))
        const pastExp = pastItems.filter(t => t.kind === 'expense').reduce((a, t) => a + t.amount, 0)
        const pastSav = pastItems.filter(t => t.kind === 'saving' && !t.isRollover).reduce((a, t) => a + t.amount, 0)
        const leftover = pastSalary - pastExp - pastSav

        if (leftover > 0) {
          const [py, pm] = pastKey.split('-').map(Number)
          const rolloverDate = dateKey(new Date(py, pm, 1))
          const label = `Month-end rollover · ${pastKey}`
          const { data: inserted } = await supabase
            .from('journal_entries')
            .insert({
              user_id: activeUser.id,
              entry_date: rolloverDate,
              title: label,
              amount: leftover,
              entry_type: 'saving',
              note: `rollover:${pastKey}`,
            })
            .select('id')
            .single()

          mapped.push({
            id: inserted?.id ?? `rollover-${pastKey}`,
            date: rolloverDate,
            name: label,
            category: 'Piggy bank',
            amount: leftover,
            kind: 'saving',
            isRollover: true,
          })
        }
      }

      if (cancelled) return
      setSalaries(salaryMap)
      setTransactions(mapped)
      setDataLoading(false)
    }

    loadAndRolloverUserData(user)
    return () => { cancelled = true }
  }, [user])

  async function saveSalaryForCycle(amount: number, creditDate: Date = now) {
    if (!user) return
    const budgetCycleKey = targetBudgetMonthKey(creditDate)
    const cycleItems = transactions.filter(t => t.date.startsWith(budgetCycleKey))
    const cycleExpenses = sum(cycleItems.filter(t => t.kind === 'expense'))
    const cycleSavings = sum(cycleItems.filter(t => t.kind === 'saving' && !t.isRollover))
    const remaining = amount - cycleExpenses - cycleSavings

    setSalaries(prev => ({ ...prev, [budgetCycleKey]: amount }))
    const { error } = await supabase.from('monthly_finances').upsert(
      {
        user_id: user.id,
        month_key: budgetCycleKey,
        salary: amount,
        expenses: cycleExpenses,
        savings: cycleSavings,
        remaining_budget: remaining,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,month_key' }
    )

    if (error) {
      notify(`Could not save salary: ${error.message}`)
    } else {
      const [y, m] = budgetCycleKey.split('-').map(Number)
      const cycleDateObj = new Date(y, m - 1, 1)
      notify(`Salary credited ${creditDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} and set for ${monthName(cycleDateObj)}.`)
    }
  }

  function changeMonth(offset: number) {
    const next = new Date(month.getFullYear(), month.getMonth() + offset, 1)
    setMonth(next)
    setSelected(monthKey(next) === monthKey(now) ? todayKey : dateKey(next))
  }
  function navigate(label: string, targetId?: string) {
    setActiveNav(label)
    if (label === 'Transactions') setModal('transactions')
    else if (targetId) document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  async function addTransaction(event: FormEvent<HTMLFormElement>, kind: 'expense' | 'saving') {
    event.preventDefault()
    if (!editable || !user) return
    if (!salary) { setSalaryInput(''); setModal('salary'); return }
    const data = new FormData(event.currentTarget)
    const amount = Number(data.get('amount'))
    if (!Number.isFinite(amount) || amount <= 0) return
    const category = String(data.get('category'))
    const title = String(data.get('name') || category)

    const { data: inserted, error } = await supabase
      .from('journal_entries')
      .insert({
        user_id: user.id,
        entry_date: todayKey,
        title,
        amount,
        entry_type: kind,
        note: category,
      })
      .select('id')
      .single()

    if (error) {
      notify(`Could not save entry: ${error.message}`)
      return
    }

    setTransactions(prev => [...prev, { id: inserted?.id ?? Date.now(), date: todayKey, amount, category, name: title, kind }])
    event.currentTarget.reset()
    notify(kind === 'expense' ? 'Expense added. Your budget is up to date.' : 'Savings added. One step closer to your future!')
  }
  function exportData() {
    const rows = [['Date', 'Type', 'Description', 'Category', 'Amount (INR)'], ...monthly.map(t => [t.date, t.kind, t.name, t.category, t.amount])]
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const a = document.createElement('a'); a.href = url; a.download = `SYF-${key}.csv`; a.click(); URL.revokeObjectURL(url)
    notify('Your monthly report has been downloaded.')
  }
  function transactionRows(rows: Transaction[]) {
    return rows.length ? rows.map(t => <div className="transaction" key={t.id}>
      <span className={`category-icon ${t.kind === 'saving' ? 'green' : t.category === 'Food' ? 'orange' : 'purple'}`}><Icon name={categoryIcons[t.category] || 'wallet'} size={18} /></span>
      <div className="transaction-name"><strong>{t.name}</strong><span>{t.category}{history || modal === 'transactions' ? ` · ${new Date(`${t.date}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : ''}</span></div>
      <strong className={t.kind === 'saving' ? 'positive amount' : 'amount'}>{t.kind === 'saving' ? '+' : '−'}{money(t.amount)}</strong>
    </div>) : <div className="empty-state"><Icon name="leaf" size={24} /><span>No records for this date. A fresh start.</span></div>
  }

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-gray-500">Checking session...</div>
  }

  if (!user) {
    return <AuthScreen />
  }

  const initials = (user.email || 'U').slice(0, 2).toUpperCase()
  const activeCycleForCredit = targetBudgetMonthKey(now)
  const [cy, cm] = activeCycleForCredit.split('-').map(Number)
  const activeCycleLabel = monthName(new Date(cy, cm - 1, 1))

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#" aria-label="SYF24*7 home" onClick={() => navigate('Overview', 'overview')}><div className="brand-main">SYF<span>24<span className="brand-star">*</span>7</span><span className="brand-dot" /></div><div className="brand-sub">1saveYourFuture365<svg viewBox="0 0 145 15" aria-hidden="true"><path d="M3 2c37 15 95 14 133 0m-8 0h9l-3 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div></a>
      <div className="workspace"><span className="workspace-icon"><Icon name="wallet" size={18} /></span><div><strong>Personal workspace</strong><span>Make every day count</span></div><Icon name="chevron" size={14} /></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{([{ label: 'Overview', icon: 'grid', id: 'overview' }, { label: 'Transactions', icon: 'wallet' }, { label: 'Analytics', icon: 'trend', id: 'analytics' }, { label: 'Savings goals', icon: 'target', id: 'savings-target' }, { label: 'Budgets', icon: 'cart', id: 'grocery-budget' }] as { label: string; icon: IconName; id?: string }[]).map(item => <button key={item.label} className={`nav-item ${activeNav === item.label ? 'active' : ''}`} onClick={() => navigate(item.label, item.id)}><Icon name={item.icon} />{item.label}{item.label === 'Overview' && <span className="nav-active-dot" />}</button>)}</nav>
      <div className="sidebar-bottom"><div className="future-card"><div className="future-art"><Icon name="leaf" size={28} /><span className="art-orbit" /></div><strong>Small steps.<br />A brighter future.</strong><p>Your financial journey starts<br />with what you do today.</p><span className="future-tag">365 days of possibilities <Icon name="arrow" size={13} /></span></div>
        <button className="nav-item help-button" onClick={() => setModal('help')}><Icon name="help" />Help & getting started<Icon name="arrow" size={15} /></button>
        <button className="nav-item" onClick={() => supabase.auth.signOut()}><Icon name="logout" />Sign out</button>
        <div className="profile"><span className="avatar">{initials}</span><div><strong>{user.email}</strong><span>Personal account</span></div><span className="online-dot" /></div></div>
    </aside>

    <div className="main-shell">
      <header className="topbar"><div className="breadcrumb">My workspace <span>/</span><strong>Overview</strong></div><div className="topbar-right"><span className="header-date"><Icon name="calendar" size={16} />{now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span><span className="topbar-divider" /><div className="notification-wrap"><button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotifications(!notifications)}><Icon name="bell" /><i /></button>{notifications && <div className="notification-panel"><strong>You’re building better habits</strong><p>Remember to log today’s expenses and set a little aside for your future.</p><span>Daily reminder · Today</span></div>}</div><span className="avatar small">{initials}</span></div></header>
      <main id="overview">
        <section className="page-heading"><div><div className="eyebrow"><span /> YOUR MONEY, WITH A LITTLE MORE INTENTION</div><h1>Let’s build a brighter future<span>.</span></h1><p>A little awareness today. A lot more freedom tomorrow.</p></div><button className="button outline export-button" onClick={exportData}><Icon name="download" size={16} />Export report</button></section>
        <div className="overview-toolbar"><div className="section-kicker">Your financial overview <span className="live-badge"><span /> {dataLoading ? 'Syncing...' : 'Live updates'}</span></div><div className="month-switch"><button aria-label="Previous month" onClick={() => changeMonth(-1)}><Icon name="chevron" size={14} className="rotate" /></button><Icon name="calendar" size={15} /><span>{monthName(month)}</span><button aria-label="Next month" onClick={() => changeMonth(1)}><Icon name="chevron" size={14} /></button></div></div>
        {!salary && <div className="salary-reminder"><Icon name="wallet" size={18} /><span>No salary allocated for {monthName(month)} yet. Credit your salary on the last working day to fund this month’s budget.</span><button onClick={() => { setSalaryInput(''); setModal('salary') }}>Add salary <Icon name="arrow" size={15} /></button></div>}
        <section className="summary-grid">
          <div className="summary-card salary-summary"><div className="summary-top"><span>Budget salary ({month.toLocaleDateString('en-IN', { month: 'short' })})</span><span className="summary-icon"><Icon name="wallet" size={19} /></span></div><div className="summary-value">{money(salary)}<button aria-label="Edit monthly salary" className="edit-salary" onClick={() => { setSalaryInput(salary ? String(salary) : ''); setModal('salary') }}><Icon name="plus" size={14} /></button></div><div className="summary-foot"><span className="salary-status"><Icon name="check" size={12} />{salary ? creditedInMonthLabel(key) : 'Salary required'}</span><span>{month.toLocaleDateString('en-IN', { month: 'short' })} {month.getFullYear()}</span></div></div>
          <Summary title="Total expenses" value={money(expenses)} icon="wallet" color="orange" note="Every expense, accounted for" spark="3,25 12,19 20,24 28,10 38,16 46,6 57,14 65,3" />
          <Summary title="Total savings" value={money(totalAccumulatedSavings)} icon="piggy" color="green" note={`${Math.round(progress)}% of ${month.toLocaleDateString('en-IN', { month: 'short' })} target`} spark="3,29 12,24 20,26 28,18 38,20 46,11 57,13 65,3" />
          <Summary title="Remaining budget" value={money(remainingBudget)} icon="bag" color="purple" note="Rolls to savings at month-end" spark="3,4 12,9 20,7 28,17 38,14 46,22 57,19 65,29" />
        </section>
        <div className="dashboard-grid">
          <section className="card chart-card" id="analytics">
            <div className="card-heading"><div><h2>Expense overview</h2><p>A little clarity on where your money goes.</p></div><span className="chart-legend"><i />Expenses</span></div>
            <div className="chart-stats"><strong>{money(expenses)}</strong><span>this month</span><div className="average"><span>Daily average</span><strong>{money(elapsedDays ? expenses / elapsedDays : 0)}</strong></div></div>
            <div className="chart-container"><div className="y-labels">{[maxGraph, maxGraph * .75, maxGraph * .5, maxGraph * .25, 0].map(v => <span key={v}>{v ? `${(v / 1000).toFixed(v % 1000 ? 1 : 0)}k` : '0'}</span>)}</div><div className="chart-plot">
              <svg viewBox="0 0 650 165" preserveAspectRatio="none" role="img" aria-label={`Daily expenses for ${monthName(month)}. Total ${money(expenses)}.`}>
                <defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#97b884" stopOpacity=".36" /><stop offset="100%" stopColor="#c4d9b7" stopOpacity=".025" /></linearGradient></defs>
                {[25, 56.25, 87.5, 118.75, 150].map(y => <line key={y} x1="0" y1={y} x2="650" y2={y} stroke="#edf0ea" strokeDasharray="3 5" />)}
                {elapsedDays > 0 && <><path d={`M0,150 L${graphPoints.join(' L')} L${((Math.max(elapsedDays, 1) - 1) / Math.max(daysInMonth - 1, 1)) * 650},150 Z`} fill="url(#chart-fill)" /><polyline points={graphPoints.join(' ')} fill="none" stroke="#70965f" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" /></>}
                {hovered !== null && <><line x1={hovered / Math.max(daysInMonth - 1, 1) * 650} y1="15" x2={hovered / Math.max(daysInMonth - 1, 1) * 650} y2="150" stroke="#a0b292" strokeDasharray="3 3" /><circle cx={hovered / Math.max(daysInMonth - 1, 1) * 650} cy={graphY(dailyExpenses[hovered])} r="4" fill="#557a45" stroke="white" strokeWidth="2" /></>}
              </svg>
              <div className="chart-hitboxes">{dailyExpenses.map((value, i) => <button key={i} aria-label={`${i + 1} ${month.toLocaleDateString('en-IN', { month: 'short' })}: ${money(value)}`} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(i)} onBlur={() => setHovered(null)} onClick={() => { if (dateKey(new Date(month.getFullYear(), month.getMonth(), i + 1)) <= todayKey) setSelected(dateKey(new Date(month.getFullYear(), month.getMonth(), i + 1))) }}>{hovered === i && <span className={`chart-tooltip ${i > daysInMonth - 5 ? 'align-right' : ''}`}>{i + 1} {month.toLocaleDateString('en-IN', { month: 'short' })}<b>{money(value)}</b></span>}</button>)}</div>
              <div className="x-labels">{[1, 5, 10, 15, 20, 25, daysInMonth].map(d => <span key={d} style={{ left: `${(d - 1) / Math.max(daysInMonth - 1, 1) * 100}%` }}>{String(d).padStart(2, '0')}</span>)}</div>
            </div></div>
            <div className="chart-footer"><span><Icon name="leaf" size={14} />A mindful day makes a meaningful difference.</span><span>Amounts in INR</span></div>
          </section>
          <section className="card calendar-card">
            <div className="card-heading"><h2>Your daily journal</h2><button className="text-button" onClick={() => { setMonth(new Date(now.getFullYear(), now.getMonth(), 1)); setSelected(todayKey) }}>Today</button></div>
            <div className="calendar-heading"><div className="calendar-selects"><select aria-label="Calendar month" value={month.getMonth()} onChange={e => { const next = new Date(month.getFullYear(), Number(e.target.value), 1); setMonth(next); setSelected(monthKey(next) === monthKey(now) ? todayKey : dateKey(next)) }}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i}>{new Date(2024, i, 1).toLocaleDateString('en-IN', { month: 'long' })}</option>)}</select><select aria-label="Calendar year" value={month.getFullYear()} onChange={e => { const next = new Date(Number(e.target.value), month.getMonth(), 1); setMonth(next); setSelected(monthKey(next) === monthKey(now) ? todayKey : dateKey(next)) }}>{Array.from(new Set([...Array.from({ length: 8 }, (_, i) => now.getFullYear() - 5 + i), month.getFullYear()])).sort().map(y => <option key={y}>{y}</option>)}</select></div><div className="calendar-arrows"><button className="icon-button" aria-label="Previous calendar month" onClick={() => changeMonth(-1)}><Icon name="chevron" className="rotate" size={15} /></button><button className="icon-button" aria-label="Next calendar month" onClick={() => changeMonth(1)}><Icon name="chevron" size={15} /></button></div></div>
            <div className="calendar-grid">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span className="day-label" key={`day-${i}`}>{d}</span>)}{Array.from({ length: (month.getDay() + 6) % 7 }, (_, i) => <span key={`blank-${i}`} />)}{Array.from({ length: daysInMonth }, (_, i) => { const day = dateKey(new Date(month.getFullYear(), month.getMonth(), i + 1)); return <button key={day} disabled={day > todayKey} aria-label={`${day}${day === todayKey ? ', today' : ''}`} aria-pressed={day === selected} className={`calendar-day ${day === selected ? 'selected' : ''} ${day === todayKey ? 'today' : ''}`} onClick={() => setSelected(day)}>{i + 1}{monthly.some(t => t.date === day) && <span className="record-dot" />}</button> })}</div>
            <div className="calendar-legend"><span><i className="legend-today" />Today</span><span><i className="legend-record" />Has entries</span><span><i className="legend-future" />Upcoming</span></div>
          </section>
          <section className="card expense-card" id="expenses">
            <div className="card-heading"><div className="title-with-icon"><span className="heading-icon orange"><Icon name="wallet" size={18} /></span><div><h2>Add your expense</h2><p>Little spends. Full picture.</p></div></div><span className="date-pill"><Icon name="calendar" size={13} />{selectedLabel}{editable ? ', Today' : ''}</span></div>
            {!editable && <div className="read-only-note">You’re viewing a past date. New entries can only be added today.</div>}
            <form onSubmit={e => addTransaction(e, 'expense')} className="entry-form">
              <label className="description-field">Expense description<input name="name" placeholder="What did you spend on?" required maxLength={80} disabled={!editable} /></label>
              <div className="form-row"><label>Category<select name="category" disabled={!editable}>{categories.map(c => <option key={c}>{c}</option>)}</select></label><label className="amount-field">Amount<div className="currency-input"><span>₹</span><input aria-label="Expense amount" name="amount" type="number" min=".01" step=".01" placeholder="0.00" required disabled={!editable} /></div></label><button className="button primary add-button" disabled={!editable}><Icon name="plus" size={17} />Add expense</button></div>
            </form>
            <div className="list-heading"><h3>{editable ? 'Today’s expenses' : `Expenses · ${selectedLabel}`}</h3><span>{money(sum(transactions.filter(t => t.date === selected && t.kind === 'expense')))} <small>total</small></span></div>
            <div className="transaction-list">{transactionRows(transactions.filter(t => t.date === selected && t.kind === 'expense'))}</div>
          </section>
          <section className="card target-card" id="savings-target">
            <div className="card-heading"><div className="title-with-icon"><span className="heading-icon green"><Icon name="target" size={18} /></span><h2>My savings target</h2></div><span className="subtle-badge">20% of salary</span></div>
            <div className="target-body"><div className="progress-ring" style={{ '--progress': `${progress}%` } as CSSProperties}><div><strong>{Math.round(progress)}<small>%</small></strong><span>completed</span></div></div><div className="target-stats"><span>Saved this month</span><strong>{money(manualMonthlySavings)}</strong><p>of {money(target)} target</p><div className="target-remaining"><span className="tiny-dot" />{money(Math.max(target - manualMonthlySavings, 0))} to go</div></div></div>
            <div className="encouragement"><Icon name="leaf" size={17} /><p>{progress >= 100 ? 'You did it! Your future self says thank you.' : 'You’re planting the seeds for a better tomorrow.'}</p></div>
            <div className="target-bottom"><span>Consistency is your superpower.</span><Icon name="trend" size={17} /></div>
          </section>
          <section className="card savings-card" id="daily-savings">
            <div className="card-heading"><div className="title-with-icon"><span className="heading-icon green"><Icon name="piggy" size={18} /></span><div><h2>Daily savings</h2><p>Pay your future self first.</p></div></div><button className="text-button" onClick={() => setHistory(!history)}>{history ? 'Daily view' : 'View history'}<Icon name="arrow" size={14} /></button></div>
            <div className="saving-totals"><div><span>{editable ? 'Saved today' : `Saved · ${selectedLabel}`}</span><strong>{money(sum(transactions.filter(t => t.date === selected && t.kind === 'saving' && !t.isRollover)))}</strong></div><div><span>Total accumulated <small>· all time</small></span><strong>{money(totalAccumulatedSavings)}</strong></div></div>
            {!editable && <div className="read-only-note">Historical savings are read-only. Select today to add savings.</div>}
            <form className="entry-form saving-form" onSubmit={e => addTransaction(e, 'saving')}><div className="form-row"><label>Savings type<select name="category" disabled={!editable}><option>SIP investments</option><option>Piggy bank</option><option>Other savings</option></select></label><label className="amount-field">Amount<div className="currency-input"><span>₹</span><input aria-label="Savings amount" name="amount" type="number" min=".01" step=".01" required placeholder="0.00" disabled={!editable} /></div></label><button className="button primary add-button" disabled={!editable}><Icon name="plus" size={17} />Add savings</button></div></form>
            <div className="list-heading"><h3>{history ? `${month.toLocaleDateString('en-IN', { month: 'long' })}’s savings history` : `Savings · ${selectedLabel}`}</h3><span className="positive">Building good habits</span></div>
            <div className={`transaction-list ${history ? 'history-list' : ''}`}>{transactionRows((history ? monthly.filter(t => t.kind === 'saving') : transactions.filter(t => t.date === selected && t.kind === 'saving')).slice().reverse())}</div>
          </section>
          <section className="card grocery-card" id="grocery-budget">
            <div className="card-heading"><div className="title-with-icon"><span className="heading-icon peach"><Icon name="cart" size={18} /></span><h2>Grocery budget</h2></div><span className="subtle-badge">40% of salary</span></div>
            <div className="grocery-value"><strong>{money(grocery)}</strong><span> / {money(groceryBudget)}</span></div><div className="budget-label"><span>Spent this month</span><span className={grocery > groceryBudget ? 'negative' : 'positive'}>{groceryBudget ? Math.round(grocery / groceryBudget * 100) : 0}% used</span></div>
            <div className={`progress-bar ${grocery > groceryBudget ? 'over-budget' : ''}`}><span style={{ width: `${groceryBudget ? Math.min(grocery / groceryBudget * 100, 100) : 0}%` }} /></div>
            <div className="grocery-details"><div><span>Remaining budget</span><strong className={groceryBudget - grocery < 0 ? 'negative' : ''}>{money(groceryBudget - grocery)}</strong></div><div><span>Daily allowance <small>· {daysInMonth} days</small></span><strong>{money(groceryBudget / daysInMonth)}<small> / day</small></strong></div></div>
            <div className={`budget-status ${grocery > groceryBudget ? 'warning' : ''}`}><Icon name={grocery > groceryBudget ? 'wallet' : 'check'} size={15} />{!salary ? 'Add your salary to set a grocery budget' : grocery > groceryBudget ? 'You’ve exceeded your grocery budget' : 'Looking good! You’re within your budget.'}</div>
          </section>
          <section className="card monthly-salary-card"><span className="heading-icon green"><Icon name="wallet" size={22} /></span><div><h2>Monthly salary</h2><p>Credited on the last working day of the prior month to fund {monthName(month)}’s budget.</p></div><div className="salary-inline"><span>{creditedInMonthLabel(key)}</span><strong>{money(salary)}</strong></div><button className="button outline" onClick={() => { setSalaryInput(salary ? String(salary) : ''); setModal('salary') }}>{salary ? 'Update salary' : 'Add salary'}<Icon name="arrow" size={16} /></button></section>
        </div>
        <footer className="page-footer"><span><Icon name="leaf" size={14} />A better financial future, one day at a time.</span><span>Made for your everyday. Built for your tomorrow.</span><span>SYF24*7 © {now.getFullYear()}</span></footer>
      </main>
    </div>
    {notice && <div className="toast" role="status"><span><Icon name="check" size={17} /></span>{notice}<button aria-label="Dismiss notification" onClick={() => setNotice('')}><Icon name="close" size={15} /></button></div>}
    {modal && <div className="modal-overlay" onClick={() => setModal(null)}><section role="dialog" aria-modal="true" aria-labelledby="modal-title" className={`modal ${modal === 'transactions' ? 'ledger-modal' : ''}`} onClick={e => e.stopPropagation()}><button className="modal-close icon-button" aria-label="Close dialog" onClick={() => setModal(null)}><Icon name="close" /></button>
      {modal === 'salary' && <><span className="modal-icon"><Icon name="wallet" size={28} /></span><h2 id="modal-title">Salary credited for {now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}.</h2><p>Credited on {now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} (last working day) — this salary will fund your <strong>{activeCycleLabel}</strong> budget, 20% savings target, and 40% grocery budget.</p><form onSubmit={e => { e.preventDefault(); const amount = Number(salaryInput); if (amount > 0 && Number.isFinite(amount)) { saveSalaryForCycle(amount, now); setModal(null) } }}><label>Actual credited salary<div className="currency-input"><span>₹</span><input autoFocus type="number" min="1" step=".01" required value={salaryInput} placeholder="Enter your monthly salary" onChange={e => setSalaryInput(e.target.value)} /></div></label><div className="salary-preview"><span>Savings target (20%) <b>{money(Number(salaryInput) * .2)}</b></span><span>Grocery budget (40%) <b>{money(Number(salaryInput) * .4)}</b></span></div><button className="button primary">Save salary for {activeCycleLabel} <Icon name="arrow" size={17} /></button></form><small>Remaining budget at month-end automatically rolls into your total accumulated savings.</small></>}
      {modal === 'transactions' && <><h2 id="modal-title">Your transactions</h2><p>Every little step in {monthName(month)}.</p><div className="ledger-search"><Icon name="search" size={18} /><input autoFocus placeholder="Search description or category…" aria-label="Search transactions" value={ledgerFilter} onChange={e => setLedgerFilter(e.target.value)} /></div><div className="ledger-totals"><span>Expenses <b>{money(expenses)}</b></span><span>Manual savings <b className="positive">{money(manualMonthlySavings)}</b></span><button className="text-button" onClick={exportData}><Icon name="download" size={15} />Export</button></div><div className="ledger-list">{transactionRows(monthly.filter(t => `${t.name} ${t.category}`.toLowerCase().includes(ledgerFilter.toLowerCase())).slice().reverse())}</div></>}
      {modal === 'help' && <><span className="modal-icon"><Icon name="leaf" size={28} /></span><h2 id="modal-title">Small steps, a brighter future.</h2><p>Your simple guide to making every day count.</p><div className="help-steps"><div><b>01</b><span><strong>Last-working-day salary credit</strong>Salary credited at month-end funds the upcoming month’s expenses, savings target (20%), and grocery budget (40%).</span></div><div><b>02</b><span><strong>Fresh monthly tracking</strong>Each month starts with its own budget cycle while keeping your historical journal records intact.</span></div><div><b>03</b><span><strong>Automatic month-end rollover</strong>Any unspent remaining budget at the end of a month rolls directly into your total accumulated savings.</span></div></div><button className="button primary" onClick={() => setModal(null)}>Let’s make progress <Icon name="arrow" size={17} /></button></>}
    </section></div>}
  </div>
}

function Summary({ title, value, icon, color, note, spark }: { title: string; value: string; icon: IconName; color: 'orange' | 'green' | 'purple'; note: string; spark: string }) {
  return <div className="summary-card">
    <div className="summary-top"><span>{title}</span><span className={`summary-icon ${color}`}><Icon name={icon} size={19} /></span></div>
    <div className="summary-value">{value}</div>
    <div className="summary-foot">
      <span>{note}</span>
      <svg viewBox="0 0 68 32" width="68" height="32" aria-hidden="true">
        <polyline points={spark} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </div>
}