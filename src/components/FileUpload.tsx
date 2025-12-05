import { useCallback, useState } from 'react'
import { UploadSimple, CheckCircle, XCircle } from '@phosphor-icons/react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface FileUploadProps {
  onFileUpload: (file: File) => void
  isProcessing: boolean
}

export function FileUpload({ onFileUpload, isProcessing }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const validateFile = (file: File): boolean => {
    const validExtensions = ['.log', '.txt']
    const hasValidExtension = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext))
    
    if (!hasValidExtension) {
      setError('Please upload a .log or .txt file')
      return false
    }

    if (file.size > 50 * 1024 * 1024) {
      setError('File size must be less than 50MB')
      return false
    }

    setError(null)
    return true
  }

  const handleFile = (file: File) => {
    if (validateFile(file)) {
      onFileUpload(file)
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const file = e.dataTransfer.files[0]
    if (file) {
      handleFile(file)
    }
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFile(file)
    }
  }

  return (
    <Card
      className={cn(
        'relative overflow-hidden transition-all duration-200',
        isDragging && 'ring-2 ring-accent shadow-lg shadow-accent/20',
        error && 'ring-2 ring-destructive'
      )}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <div className="p-12 flex flex-col items-center justify-center text-center min-h-[300px]">
        {isProcessing ? (
          <>
            <div className="w-16 h-16 rounded-full border-4 border-accent/20 border-t-accent animate-spin mb-4" />
            <p className="text-lg font-medium">Processing log file...</p>
            <p className="text-sm text-muted-foreground mt-2">Analyzing errors and patterns</p>
          </>
        ) : (
          <>
            <div className={cn(
              'w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mb-6 transition-all duration-200',
              isDragging && 'scale-110 bg-accent/20'
            )}>
              <UploadSimple 
                className={cn(
                  'transition-colors duration-200',
                  isDragging ? 'text-accent' : 'text-accent/70'
                )}
                size={40}
              />
            </div>
            
            <h3 className="text-xl font-semibold mb-2">
              {isDragging ? 'Drop your log file here' : 'Upload Log File'}
            </h3>
            
            <p className="text-muted-foreground mb-6 max-w-md">
              Drag and drop your log file here, or click to browse. Supports .log and .txt files up to 50MB.
            </p>

            <input
              type="file"
              id="file-upload"
              className="hidden"
              accept=".log,.txt"
              onChange={handleFileInput}
            />
            
            <Button 
              asChild
              size="lg"
              className="bg-accent text-accent-foreground hover:bg-accent/90 font-medium transition-all duration-150"
            >
              <label htmlFor="file-upload" className="cursor-pointer">
                Choose File
              </label>
            </Button>

            {error && (
              <div className="mt-6 flex items-center gap-2 text-destructive">
                <XCircle size={20} />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  )
}
