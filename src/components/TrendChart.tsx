import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { Card } from '@/components/ui/card'
import { TimeSeriesDataPoint } from '@/lib/types'

interface TrendChartProps {
  data: TimeSeriesDataPoint[]
}

const SEVERITY_COLORS: Record<string, string> = {
  CRITICAL: 'oklch(0.65 0.25 25)',
  ERROR: 'oklch(0.65 0.25 25 / 0.8)',
  WARNING: 'oklch(0.75 0.18 75)',
  INFO: 'oklch(0.70 0.15 195)'
}

export function TrendChart({ data }: TrendChartProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const container = svgRef.current.parentElement
    if (!container) return

    const margin = { top: 20, right: 100, bottom: 60, left: 60 }
    const width = container.clientWidth - margin.left - margin.right
    const height = 300 - margin.top - margin.bottom

    const g = svg
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`)

    const dataWithDates = data.map(d => ({
      ...d,
      timestamp: new Date(d.timestamp)
    }))

    const groupedBySeverity = d3.group(dataWithDates, d => d.severity)

    const x = d3.scaleTime()
      .domain(d3.extent(dataWithDates, d => d.timestamp) as [Date, Date])
      .range([0, width])

    const y = d3.scaleLinear()
      .domain([0, d3.max(dataWithDates, d => d.count) || 0])
      .nice()
      .range([height, 0])

    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x).ticks(6))
      .selectAll('text')
      .style('fill', 'oklch(0.95 0.01 250)')
      .style('font-family', 'Space Grotesk, sans-serif')
      .style('font-size', '12px')
      .attr('transform', 'rotate(-45)')
      .style('text-anchor', 'end')

    g.append('g')
      .call(d3.axisLeft(y).ticks(5))
      .selectAll('text')
      .style('fill', 'oklch(0.95 0.01 250)')
      .style('font-family', 'JetBrains Mono, monospace')
      .style('font-size', '12px')

    g.selectAll('.domain, .tick line')
      .style('stroke', 'oklch(0.28 0.02 250)')

    const tooltip = d3.select('body')
      .append('div')
      .style('position', 'absolute')
      .style('background', 'oklch(0.20 0.015 250)')
      .style('border', '1px solid oklch(0.28 0.02 250)')
      .style('border-radius', '8px')
      .style('padding', '12px')
      .style('font-family', 'Space Grotesk, sans-serif')
      .style('font-size', '14px')
      .style('color', 'oklch(0.95 0.01 250)')
      .style('pointer-events', 'none')
      .style('opacity', 0)
      .style('z-index', 1000)

    const line = d3.line<TimeSeriesDataPoint>()
      .x(d => x(d.timestamp))
      .y(d => y(d.count))
      .curve(d3.curveMonotoneX)

    groupedBySeverity.forEach((points, severity) => {
      const sortedPoints = points.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
      
      const path = g.append('path')
        .datum(sortedPoints)
        .attr('fill', 'none')
        .attr('stroke', SEVERITY_COLORS[severity])
        .attr('stroke-width', 2.5)
        .attr('d', line)

      const totalLength = path.node()?.getTotalLength() || 0
      
      path
        .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
        .attr('stroke-dashoffset', totalLength)
        .transition()
        .duration(1000)
        .ease(d3.easeQuadOut)
        .attr('stroke-dashoffset', 0)

      g.selectAll(`.dot-${severity}`)
        .data(sortedPoints)
        .enter()
        .append('circle')
        .attr('class', `dot-${severity}`)
        .attr('cx', d => x(d.timestamp))
        .attr('cy', d => y(d.count))
        .attr('r', 0)
        .attr('fill', SEVERITY_COLORS[severity])
        .style('cursor', 'pointer')
        .on('mouseenter', function(event, d) {
          d3.select(this)
            .transition()
            .duration(150)
            .attr('r', 6)

          tooltip
            .transition()
            .duration(200)
            .style('opacity', 1)
          
          tooltip
            .html(`
              <div style="font-weight: 600; margin-bottom: 4px;">${severity}</div>
              <div style="font-family: 'JetBrains Mono', monospace; margin-bottom: 2px;">Count: ${d.count}</div>
              <div style="font-size: 12px; color: oklch(0.60 0.01 250);">${d.timestamp.toLocaleString()}</div>
            `)
            .style('left', `${event.pageX + 10}px`)
            .style('top', `${event.pageY - 10}px`)
        })
        .on('mouseleave', function() {
          d3.select(this)
            .transition()
            .duration(150)
            .attr('r', 4)

          tooltip
            .transition()
            .duration(200)
            .style('opacity', 0)
        })
        .transition()
        .duration(400)
        .delay((d, i) => i * 50 + 1000)
        .attr('r', 4)
    })

    const legend = g.append('g')
      .attr('transform', `translate(${width + 20}, 20)`)

    Array.from(groupedBySeverity.keys()).forEach((severity, i) => {
      const legendRow = legend.append('g')
        .attr('transform', `translate(0, ${i * 25})`)

      legendRow.append('circle')
        .attr('r', 5)
        .attr('fill', SEVERITY_COLORS[severity as string])

      legendRow.append('text')
        .attr('x', 15)
        .attr('y', 5)
        .style('fill', 'oklch(0.95 0.01 250)')
        .style('font-family', 'Space Grotesk, sans-serif')
        .style('font-size', '13px')
        .text(severity)
    })

    return () => {
      tooltip.remove()
    }
  }, [data])

  if (data.length === 0) {
    return (
      <Card className="p-8">
        <h3 className="text-lg font-semibold mb-4">Error Trends Over Time</h3>
        <div className="flex items-center justify-center h-[300px] text-muted-foreground">
          No timestamp data available for trend analysis
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-8">
      <h3 className="text-lg font-semibold mb-6">Error Trends Over Time</h3>
      <div className="w-full overflow-x-auto">
        <svg ref={svgRef} />
      </div>
    </Card>
  )
}
