import { useNavigate } from 'react-router-dom'
import { UserAvatar } from '@/components/shared/user-avatar'
import { LinkedAccountBadge } from './linked-account-badge'
import type { Client } from '@/types/client'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ClientCardProps {
  client: Client
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ClientCard({ client }: ClientCardProps) {
  const { fullName, email, phone, tags, linkedUserId, createdAt } = client
  const navigate = useNavigate()

  return (
    <article
      className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 flex flex-col gap-3 hover:border-zinc-700 transition-colors cursor-pointer"
      aria-label={`Cliente: ${fullName}`}
      onClick={() => navigate(`/clientes/${client.id}`)}
      role="article"
    >
      {/* Header: avatar + name */}
      <div className="flex items-start gap-3">
        <UserAvatar fullName={fullName} size="md" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white truncate">{fullName}</p>
          {email && (
            <p className="text-xs text-zinc-400 truncate">{email}</p>
          )}
          {!email && phone && (
            <p className="text-xs text-zinc-400 truncate">{phone}</p>
          )}
        </div>
      </div>

      {/* Contact details */}
      {email && phone && (
        <p className="text-xs text-zinc-500">{phone}</p>
      )}

      {/* Tags */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer: linked badge + date */}
      <div className="flex items-center justify-between flex-wrap gap-2 pt-1 border-t border-zinc-800">
        <LinkedAccountBadge linkedUserId={linkedUserId} />
        <time
          dateTime={createdAt}
          className="ml-auto text-xs text-zinc-500"
          aria-label={`Alta: ${formatDate(createdAt)}`}
        >
          {formatDate(createdAt)}
        </time>
      </div>
    </article>
  )
}
