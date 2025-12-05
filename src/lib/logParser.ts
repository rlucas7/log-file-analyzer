import { LogEntry, ErrorSeverity, AnalysisResult, ErrorFrequency, TimeSeriesDataPoint } from './types'

const SEVERITY_PATTERNS: Record<ErrorSeverity, RegExp[]> = {
  CRITICAL: [
    /\bFATAL\b/i,
    /\bCRITICAL\b/i,
    /\bEMERGENCY\b/i,
    /\bSEVERE\b/i
  ],
  ERROR: [
    /\bERROR\b/i,
    /\bERR\b/i,
    /\bEXCEPTION\b/i,
    /\bFAILED\b/i,
    /\bFAILURE\b/i
  ],
  WARNING: [
    /\bWARN\b/i,
    /\bWARNING\b/i,
    /\bCAUTION\b/i,
    /\bDEPRECATED\b/i
  ],
  INFO: [
    /\bINFO\b/i,
    /\bNOTICE\b/i,
    /\bDEBUG\b/i
  ]
}

const TIMESTAMP_PATTERNS = [
  /^\[?(\d{4}-\d{2}-\d{2}[\sT]\d{2}:\d{2}:\d{2}(?:\.\d{3})?(?:Z|[+-]\d{2}:?\d{2})?)\]?/,
  /^\[?(\d{2}\/\d{2}\/\d{4}\s+\d{2}:\d{2}:\d{2})\]?/,
  /^(\d{10,13})\s/,
  /^\[?(\w{3}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2})\]?/
]

function detectSeverity(line: string): ErrorSeverity | null {
  for (const [severity, patterns] of Object.entries(SEVERITY_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(line)) {
        return severity as ErrorSeverity
      }
    }
  }
  return null
}

function extractTimestamp(line: string): Date | undefined {
  for (const pattern of TIMESTAMP_PATTERNS) {
    const match = line.match(pattern)
    if (match) {
      const timestampStr = match[1]
      const date = new Date(timestampStr)
      if (!isNaN(date.getTime())) {
        return date
      }
      if (/^\d{10,13}$/.test(timestampStr)) {
        const timestamp = parseInt(timestampStr)
        const adjustedTimestamp = timestampStr.length === 10 ? timestamp * 1000 : timestamp
        return new Date(adjustedTimestamp)
      }
    }
  }
  return undefined
}

export function parseLogFile(content: string, fileName: string, fileSize: number): AnalysisResult {
  const lines = content.split('\n')
  const logEntries: LogEntry[] = []
  
  lines.forEach((line, index) => {
    const trimmedLine = line.trim()
    if (!trimmedLine) return
    
    const severity = detectSeverity(trimmedLine)
    if (severity) {
      const timestamp = extractTimestamp(trimmedLine)
      logEntries.push({
        id: `${index}-${Date.now()}`,
        line: index + 1,
        timestamp,
        severity,
        message: trimmedLine.slice(0, 200),
        fullText: trimmedLine
      })
    }
  })

  const errorsByType: ErrorFrequency[] = ['CRITICAL', 'ERROR', 'WARNING', 'INFO'].map(severity => {
    const count = logEntries.filter(entry => entry.severity === severity).length
    return {
      severity: severity as ErrorSeverity,
      count,
      percentage: logEntries.length > 0 ? (count / logEntries.length) * 100 : 0
    }
  }).filter(item => item.count > 0)

  const timeSeriesData: TimeSeriesDataPoint[] = []
  const entriesWithTimestamps = logEntries.filter(entry => entry.timestamp)
  
  if (entriesWithTimestamps.length > 0) {
    const grouped = new Map<string, Map<ErrorSeverity, number>>()
    
    entriesWithTimestamps.forEach(entry => {
      const hourKey = entry.timestamp!.toISOString().slice(0, 13)
      if (!grouped.has(hourKey)) {
        grouped.set(hourKey, new Map())
      }
      const hourMap = grouped.get(hourKey)!
      hourMap.set(entry.severity, (hourMap.get(entry.severity) || 0) + 1)
    })
    
    grouped.forEach((severityMap, hourKey) => {
      severityMap.forEach((count, severity) => {
        timeSeriesData.push({
          timestamp: new Date(hourKey + ':00:00.000Z'),
          count,
          severity
        })
      })
    })
    
    timeSeriesData.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
  }

  return {
    fileName,
    fileSize,
    totalLines: lines.length,
    totalErrors: logEntries.length,
    errorsByType,
    logEntries,
    timeSeriesData,
    uploadedAt: new Date()
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

export function getSeverityColor(severity: ErrorSeverity): string {
  const colors: Record<ErrorSeverity, string> = {
    CRITICAL: 'rgb(from var(--error-critical) r g b)',
    ERROR: 'rgb(from var(--error-critical) r g b / 0.8)',
    WARNING: 'rgb(from var(--error-warning) r g b)',
    INFO: 'rgb(from var(--error-info) r g b)'
  }
  return colors[severity]
}
