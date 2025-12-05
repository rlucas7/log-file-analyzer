import { Card } from '@/components/ui/card'
import { AnalysisResult } from '@/lib/types'
import { formatFileSize } from '@/lib/logParser'
import { FileText, Warning, ListChecks, Calendar } from '@phosphor-icons/react'
import { motion } from 'framer-motion'

interface StatsOverviewProps {
  analysis: AnalysisResult
}

export function StatsOverview({ analysis }: StatsOverviewProps) {
  const stats = [
    {
      label: 'Total Errors',
      value: analysis.totalErrors,
      icon: Warning,
      color: 'text-error-critical'
    },
    {
      label: 'Total Lines',
      value: analysis.totalLines.toLocaleString(),
      icon: ListChecks,
      color: 'text-accent'
    },
    {
      label: 'File Size',
      value: formatFileSize(analysis.fileSize),
      icon: FileText,
      color: 'text-error-info'
    },
    {
      label: 'Analyzed',
      value: new Date(analysis.uploadedAt).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      icon: Calendar,
      color: 'text-error-warning'
    }
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-2">{stat.label}</p>
                <motion.p 
                  className="text-2xl font-mono font-semibold tabular-nums tracking-tight"
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.4, delay: index * 0.1 + 0.2 }}
                >
                  {stat.value}
                </motion.p>
              </div>
              <div className={`p-2 rounded-lg bg-card ${stat.color}/20`}>
                <stat.icon className={stat.color} size={24} />
              </div>
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  )
}
