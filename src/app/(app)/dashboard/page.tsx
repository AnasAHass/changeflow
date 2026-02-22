import { getDashboardStats } from '@/server/data'
import { PageHeader } from '@/components/domain/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { formatDistanceToNow } from 'date-fns'
import {
  AlertTriangle,
  FileText,
  PoundSterling,
  Clock,
  Activity,
  MessageSquare,
  Paperclip,
} from 'lucide-react'
import type { AuditLogEntry } from '@/types/database'

const currencyFormatter = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  maximumFractionDigits: 0,
})

function getActivityIcon(action: string) {
  switch (action) {
    case 'created':
      return <FileText className="h-4 w-4 text-blue-500" />
    case 'status_changed':
      return <Activity className="h-4 w-4 text-amber-500" />
    case 'comment_added':
      return <MessageSquare className="h-4 w-4 text-green-500" />
    case 'file_uploaded':
      return <Paperclip className="h-4 w-4 text-purple-500" />
    default:
      return <Activity className="h-4 w-4 text-muted-foreground" />
  }
}

function getActivityDescription(entry: AuditLogEntry & { full_name: string }) {
  const details = entry.details as Record<string, string>

  switch (entry.action) {
    case 'created':
      return (
        <>
          <span className="font-medium text-foreground">{entry.full_name}</span>{' '}
          created a new change
          {details.title && (
            <>
              {' '}
              <span className="font-medium text-foreground">
                {details.title}
              </span>
            </>
          )}
        </>
      )
    case 'status_changed':
      return (
        <>
          <span className="font-medium text-foreground">{entry.full_name}</span>{' '}
          changed status from{' '}
          <span className="font-medium text-foreground">{details.from}</span> to{' '}
          <span className="font-medium text-foreground">{details.to}</span>
        </>
      )
    case 'comment_added':
      return (
        <>
          <span className="font-medium text-foreground">{entry.full_name}</span>{' '}
          added a comment
        </>
      )
    case 'file_uploaded':
      return (
        <>
          <span className="font-medium text-foreground">{entry.full_name}</span>{' '}
          uploaded a file
        </>
      )
    default:
      return (
        <>
          <span className="font-medium text-foreground">{entry.full_name}</span>{' '}
          {entry.action}
        </>
      )
  }
}

export default async function DashboardPage() {
  const stats = await getDashboardStats()

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Overview of all active design changes"
      />

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Open Changes */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Open Changes
            </CardTitle>
            <div>
              <FileText className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.openChanges}</div>
          </CardContent>
        </Card>

        {/* Critical Changes */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Critical Changes
            </CardTitle>
            <div>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.criticalChanges}</div>
          </CardContent>
        </Card>

        {/* Cost Exposure */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Cost Exposure
            </CardTitle>
            <div>
              <PoundSterling className="h-4 w-4 text-amber-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {currencyFormatter.format(stats.totalCostExposure)}
            </div>
          </CardContent>
        </Card>

        {/* Avg. Resolution */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg. Resolution
            </CardTitle>
            <div>
              <Clock className="h-4 w-4 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12 days</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.recentActivity.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No recent activity to display.
              </p>
            )}
            {stats.recentActivity.map((entry) => (
              <div key={entry.id} className="flex items-start gap-3">
                <div className="mt-0.5">{getActivityIcon(entry.action)}</div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm text-muted-foreground">
                    {getActivityDescription(entry)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(entry.created_at), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
