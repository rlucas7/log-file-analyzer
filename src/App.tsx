import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { FileUpload } from '@/components/FileUpload'
import { StatsOverview } from '@/components/StatsOverview'
import { ErrorFrequencyChart } from '@/components/ErrorFrequencyChart'
import { TrendChart } from '@/components/TrendChart'
import { ErrorTable } from '@/components/ErrorTable'
import { AnalysisResult } from '@/lib/types'
import { parseLogFile } from '@/lib/logParser'
import { Button } from '@/components/ui/button'
import { UploadSimple, ChartBar } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { motion } from 'framer-motion'

function App() {
  const [analysis, setAnalysis] = useKV<AnalysisResult | null>('log-analysis', null)
  const [isProcessing, setIsProcessing] = useState(false)

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true)
    
    try {
      const content = await file.text()
      
      const result = parseLogFile(content, file.name, file.size)
      
      setAnalysis(result)
      
      toast.success('Log file analyzed successfully', {
        description: `Found ${result.totalErrors} errors in ${result.totalLines} lines`
      })
    } catch (error) {
      toast.error('Failed to analyze log file', {
        description: 'Please ensure the file is a valid text-based log file'
      })
      console.error('Error parsing log file:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReset = () => {
    setAnalysis(null)
    toast.info('Analysis cleared')
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,_oklch(0.25_0.05_250)_0%,_transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_60%,_oklch(0.20_0.08_195)_0%,_transparent_50%)]" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="p-3 bg-accent/10 rounded-xl">
                <ChartBar className="text-accent" size={32} />
              </div>
              <h1 className="text-4xl font-bold tracking-tight">LogLens</h1>
            </div>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Upload and analyze log files to identify error patterns, frequency distributions, and trends over time
            </p>
          </motion.div>

          {!analysis ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <FileUpload onFileUpload={handleFileUpload} isProcessing={isProcessing} />
            </motion.div>
          ) : (
            <motion.div 
              className="space-y-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold">{analysis.fileName}</h2>
                  <p className="text-sm text-muted-foreground">
                    Analyzed {new Date(analysis.uploadedAt).toLocaleString()}
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  onClick={handleReset}
                  className="gap-2"
                >
                  <UploadSimple size={16} />
                  Upload New File
                </Button>
              </div>

              <StatsOverview analysis={analysis} />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ErrorFrequencyChart data={analysis.errorsByType} />
                <TrendChart data={analysis.timeSeriesData} />
              </div>

              <ErrorTable entries={analysis.logEntries} />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App