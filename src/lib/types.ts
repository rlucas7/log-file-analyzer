export type ErrorSeverity = 'CRITICAL' | 'ERROR' | 'WARNING' | 'INFO'

export interface LogEntry {
  id: string
  line: number
  timestamp?: Date
  severity: ErrorSeverity
  message: string
  fullText: string
}

export interface ErrorFrequency {
  severity: ErrorSeverity
  count: number
  percentage: number
}

export interface TimeSeriesDataPoint {
  timestamp: Date
  count: number
  severity: ErrorSeverity
}

export interface AnalysisResult {
  fileName: string
  fileSize: number
  totalLines: number
  totalErrors: number
  errorsByType: ErrorFrequency[]
  logEntries: LogEntry[]
  timeSeriesData: TimeSeriesDataPoint[]
  uploadedAt: Date
}
