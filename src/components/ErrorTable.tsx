import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { LogEntry, ErrorSeverity } from '@/lib/types'
import { XCircle, Warning, Info } from '@phosphor-icons/react'

interface ErrorTableProps {
  entries: LogEntry[]
}

const SEVERITY_CONFIG: Record<ErrorSeverity, { color: string; bg: string; icon: any }> = {
  CRITICAL: { 
    color: 'text-error-critical', 
    bg: 'bg-error-critical/10 border-error-critical/20',
    icon: XCircle
  },
  ERROR: { 
    color: 'text-error-critical', 
    bg: 'bg-error-critical/10 border-error-critical/20',
    icon: XCircle
  },
  WARNING: { 
    color: 'text-error-warning', 
    bg: 'bg-error-warning/10 border-error-warning/20',
    icon: Warning
  },
  INFO: { 
    color: 'text-error-info', 
    bg: 'bg-error-info/10 border-error-info/20',
    icon: Info
  }
}

export function ErrorTable({ entries }: ErrorTableProps) {
  const [selectedEntry, setSelectedEntry] = useState<LogEntry | null>(null)
  const [sortBy, setSortBy] = useState<'line' | 'severity'>('line')
  const [filterSeverity, setFilterSeverity] = useState<ErrorSeverity | 'ALL'>('ALL')

  const filteredEntries = entries.filter(entry => 
    filterSeverity === 'ALL' || entry.severity === filterSeverity
  )

  const sortedEntries = [...filteredEntries].sort((a, b) => {
    if (sortBy === 'line') {
      return a.line - b.line
    } else {
      const severityOrder: Record<ErrorSeverity, number> = {
        CRITICAL: 0,
        ERROR: 1,
        WARNING: 2,
        INFO: 3
      }
      return severityOrder[a.severity] - severityOrder[b.severity]
    }
  })

  const displayedEntries = sortedEntries.slice(0, 100)
  const uniqueSeverities = Array.from(new Set(entries.map(e => e.severity)))

  return (
    <>
      <Card className="p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <h3 className="text-lg font-semibold">Error Details</h3>
          
          <div className="flex flex-wrap gap-2">
            <Badge
              variant={filterSeverity === 'ALL' ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setFilterSeverity('ALL')}
            >
              All ({entries.length})
            </Badge>
            {uniqueSeverities.map(severity => {
              const count = entries.filter(e => e.severity === severity).length
              const config = SEVERITY_CONFIG[severity]
              return (
                <Badge
                  key={severity}
                  variant="outline"
                  className={`cursor-pointer ${filterSeverity === severity ? config.bg : ''}`}
                  onClick={() => setFilterSeverity(severity)}
                >
                  {severity} ({count})
                </Badge>
              )
            })}
          </div>
        </div>

        {displayedEntries.length === 0 ? (
          <div className="flex items-center justify-center h-[200px] text-muted-foreground">
            No errors match the selected filter
          </div>
        ) : (
          <>
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead 
                        className="cursor-pointer hover:text-foreground w-[100px]"
                        onClick={() => setSortBy('line')}
                      >
                        Line {sortBy === 'line' && '↓'}
                      </TableHead>
                      <TableHead 
                        className="cursor-pointer hover:text-foreground w-[120px]"
                        onClick={() => setSortBy('severity')}
                      >
                        Severity {sortBy === 'severity' && '↓'}
                      </TableHead>
                      <TableHead>Message</TableHead>
                      <TableHead className="w-[150px]">Timestamp</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {displayedEntries.map(entry => {
                      const config = SEVERITY_CONFIG[entry.severity]
                      const Icon = config.icon
                      return (
                        <TableRow 
                          key={entry.id}
                          className="cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => setSelectedEntry(entry)}
                        >
                          <TableCell className="font-mono text-sm text-muted-foreground">
                            {entry.line}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={config.bg}>
                              <Icon className={`${config.color} mr-1`} size={14} />
                              {entry.severity}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono text-sm max-w-[500px] truncate">
                            {entry.message}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {entry.timestamp ? new Date(entry.timestamp).toLocaleTimeString() : '-'}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
            
            {sortedEntries.length > 100 && (
              <p className="text-sm text-muted-foreground mt-4">
                Showing first 100 of {sortedEntries.length} errors
              </p>
            )}
          </>
        )}
      </Card>

      <Sheet open={!!selectedEntry} onOpenChange={() => setSelectedEntry(null)}>
        <SheetContent className="sm:max-w-[600px] overflow-y-auto">
          {selectedEntry && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  {(() => {
                    const config = SEVERITY_CONFIG[selectedEntry.severity]
                    const Icon = config.icon
                    return <Icon className={config.color} size={24} />
                  })()}
                  Error Details
                </SheetTitle>
                <SheetDescription>
                  Line {selectedEntry.line} • {selectedEntry.severity}
                </SheetDescription>
              </SheetHeader>
              
              <div className="mt-6 space-y-4">
                <div>
                  <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Severity</h4>
                  <Badge variant="outline" className={SEVERITY_CONFIG[selectedEntry.severity].bg}>
                    {selectedEntry.severity}
                  </Badge>
                </div>

                {selectedEntry.timestamp && (
                  <div>
                    <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Timestamp</h4>
                    <p className="font-mono text-sm">
                      {new Date(selectedEntry.timestamp).toLocaleString()}
                    </p>
                  </div>
                )}

                <div>
                  <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Line Number</h4>
                  <p className="font-mono text-sm">{selectedEntry.line}</p>
                </div>

                <div>
                  <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Full Message</h4>
                  <div className="bg-muted/50 rounded-lg p-4 border border-border">
                    <pre className="font-mono text-xs whitespace-pre-wrap break-all leading-relaxed">
                      {selectedEntry.fullText}
                    </pre>
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}
