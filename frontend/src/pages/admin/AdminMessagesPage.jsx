import { CheckCheck, Mail, MailOpen } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getContactMessages, markContactMessageRead } from '../../api'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import Pagination from '../../components/Pagination'
import Skeleton from '../../components/Skeleton'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../hooks/useToast'
import { cn } from '../../utils/cn'

const PAGE_SIZE = 10
const FILTERS = [
  { value: 'false', label: 'Unread' },
  { value: '', label: 'All messages' },
]

function formatReceived(value) {
  return new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

/** Messages from the public contact form. Unread first by default. */
export default function AdminMessagesPage() {
  const { showToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const read = searchParams.has('read') ? searchParams.get('read') : 'false'
  const page = Math.max(0, Number(searchParams.get('page')) || 0)
  const [markingId, setMarkingId] = useState(null)
  const messages = useAsync(() => getContactMessages({ read, page, size: PAGE_SIZE }), [read, page])

  const setParams = (changes) => {
    const next = new URLSearchParams()
    const merged = { read, page: 0, ...changes }
    next.set('read', merged.read)
    if (merged.page) next.set('page', String(merged.page))
    setSearchParams(next)
  }

  const markRead = async (message) => {
    setMarkingId(message.id)
    try {
      await markContactMessageRead(message.id)
      showToast({ title: 'Marked as read', message: message.subject })
      messages.reload()
    } catch (apiError) {
      showToast({ type: 'error', title: 'Could not update message', message: apiError.message })
    } finally {
      setMarkingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Filter messages" className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const selected = filter.value === read
          return (
            <button
              key={filter.label}
              type="button"
              aria-pressed={selected}
              onClick={() => setParams({ read: filter.value })}
              className={cn(
                'min-h-11 rounded-full border px-5 font-semibold transition-colors duration-200',
                selected ? 'border-brand-900 bg-brand-900 text-white' : 'border-line bg-white text-ink hover:bg-brand-50',
              )}
            >
              {filter.label}
            </button>
          )
        })}
      </div>

      <div aria-live="polite" className="space-y-4">
        {messages.error && <ErrorState message={messages.error.message} onRetry={messages.reload} />}
        {messages.loading && [1, 2].map((item) => <Skeleton key={item} className="h-40 rounded-3xl" />)}
        {messages.data?.content.length === 0 && (
          <EmptyState
            icon={read === 'false' ? CheckCheck : Mail}
            title={read === 'false' ? 'All caught up' : 'No messages yet'}
            description={read === 'false' ? 'There are no unread messages.' : 'Messages from the contact form will appear here.'}
          />
        )}
        {messages.data?.content.map((message) => (
          <article
            key={message.id}
            className={cn('rounded-3xl border bg-white p-5 shadow-soft sm:p-6', message.read ? 'border-line' : 'border-brand-200')}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {!message.read && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-sm font-semibold text-brand-900">
                      <span className="size-2 rounded-full bg-brand-500" aria-hidden="true" />
                      New
                    </span>
                  )}
                  <h2 className="text-lg">{message.subject}</h2>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {message.name} ·{' '}
                  <a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`} className="text-brand-700 hover:underline">
                    {message.email}
                  </a>{' '}
                  · {formatReceived(message.createdAt)}
                </p>
              </div>
              {!message.read && (
                <Button size="sm" variant="secondary" className="min-h-11" loading={markingId === message.id} onClick={() => markRead(message)}>
                  {markingId !== message.id && <MailOpen className="size-4" aria-hidden="true" />}
                  Mark as read
                </Button>
              )}
            </div>
            <p className="mt-4 whitespace-pre-line text-ink">{message.message}</p>
          </article>
        ))}
      </div>
      <Pagination page={messages.data} onPageChange={(next) => setParams({ page: next })} label="messages" />
    </div>
  )
}
