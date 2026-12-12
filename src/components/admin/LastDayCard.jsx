import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowDown, ArrowUp, Clock, Mail, UserPlus } from "lucide-react";

const METRICS = [
  { key: "new_signups", label: "New sign-ups" },
  { key: "distinct_users", label: "Active users" },
  { key: "logins", label: "Logins" },
  { key: "articles_read", label: "Marked as read" },
  { key: "article_clicks", label: "Article link clicks" },
];

function formatDateTime(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });
}

function timeAgo(iso) {
  if (!iso) return "";
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} h ago`;
  return `${Math.round(hours / 24)} days ago`;
}

function Change({ now, before }) {
  const up = now > before;
  const Icon = now === before ? null : up ? ArrowUp : ArrowDown;
  return (
    <span className={`inline-flex items-center gap-1 ${up ? "text-emerald-700" : "text-slate-500"}`}>
      {Icon && <Icon className="w-3.5 h-3.5 shrink-0" aria-label={up ? "Up" : "Down"} />}
      Day before: {before}
    </span>
  );
}

export default function LastDayCard({ stats }) {
  const last = stats?.last_24_hours;
  const before = stats?.previous_24_hours;
  if (!last || !before) return null;

  const newPeople = stats.new_signups_last_24_hours || [];
  const lastEmail = stats.last_weekly_email;

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-600" />
          Last 24 Hours
        </CardTitle>
        <CardDescription>
          Compared with the 24 hours before, to see whether the weekly email or a post elsewhere brought people in.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
          {METRICS.map(({ key, label }) => (
            <div key={key} className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{last[key] ?? 0}</p>
              <p className="mt-1 text-xs">
                <Change now={last[key] ?? 0} before={before[key] ?? 0} />
              </p>
            </div>
          ))}
        </div>

        {lastEmail && (
          <p className="flex items-start gap-2 text-sm text-slate-600">
            <Mail className="w-4 h-4 mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              Last weekly email sent {formatDateTime(lastEmail.sent_at)} ({timeAgo(lastEmail.sent_at)})
              {lastEmail.recipients ? ` to ${lastEmail.recipients} people` : ""}.
            </span>
          </p>
        )}

        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <UserPlus className="w-4 h-4 text-slate-500" aria-hidden="true" />
            Joined in the last 24 hours
          </h3>
          {newPeople.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Nobody new yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200">
              {newPeople.map((person) => (
                <li key={person.email} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-3 py-2 text-sm">
                  <span className="min-w-0 break-words">
                    <span className="font-medium text-slate-900">{person.name}</span>
                    <span className="text-slate-500"> · {person.email}</span>
                  </span>
                  <span className="text-xs text-slate-500">{formatDateTime(person.joined_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
