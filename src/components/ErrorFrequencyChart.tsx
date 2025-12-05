import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { Card } from '@/components/ui/card'
import { ErrorFrequency } from '@/lib/types'

interface ErrorFrequencyChartProps {
  data: ErrorFrequency[]
}

const SEVERITY_COLORS: Record<string, string> = {
  CRITICAL: 'oklch(0.65 0.25 25)',
  ERROR: 'oklch(0.65 0.25 25 / 0.8)',
  WARNING: 'oklch(0.75 0.18 75)',
  INFO: 'oklch(0.70 0.15 195)'
}

export function ErrorFrequencyChart({ data }: ErrorFrequencyChartProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const container = svgRef.current.parentElement
    if (!container) return

    const margin = { top: 20, right: 20, bottom: 60, left: 60 }
    const width = container.clientWidth - margin.left - margin.right
    const height = 300 - margin.top - margin.bottom

    const g = svg
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`)

    const x = d3.scaleBand()
      .domain(data.map(d => d.severity))
      .range([0, width])
      .padding(0.3)

    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.count) || 0])
      .nice()
      .range([height, 0])

    g.append('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .selectAll('text')
      .style('fill', 'oklch(0.95 0.01 250)')
      .style('font-family', 'Space Grotesk, sans-serif')
      .style('font-size', '13px')

    g.append('g')
      .attr('class', 'y-axis')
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

    g.selectAll('.bar')
      .data(data)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => x(d.severity) || 0)
      .attr('width', x.bandwidth())
      .attr('y', height)
      .attr('height', 0)
      .attr('fill', d => SEVERITY_COLORS[d.severity])
      .attr('rx', 4)
      .style('cursor', 'pointer')
      .on('mouseenter', function(event, d) {
        d3.select(this)
          .transition()
          .duration(150)
          .attr('opacity', 0.8)

        tooltip
          .transition()
          .duration(200)
          .style('opacity', 1)
        
        tooltip
          .html(`
            <div style="font-weight: 600; margin-bottom: 4px;">${d.severity}</div>
            <div style="font-family: 'JetBrains Mono', monospace;">Count: ${d.count}</div>
            <div style="font-family: 'JetBrains Mono', monospace;">Percentage: ${d.percentage.toFixed(1)}%</div>
          `)
          .style('left', `${event.pageX + 10}px`)
          .style('top', `${event.pageY - 10}px`)
      })
      .on('mouseleave', function() {
        d3.select(this)
          .transition()
          .duration(150)
          .attr('opacity', 1)

        tooltip
          .transition()
          .duration(200)
          .style('opacity', 0)
      })
      .transition()
      .duration(600)
      .delay((d, i) => i * 100)
      .attr('y', d => y(d.count))
      .attr('height', d => height - y(d.count))

    g.selectAll('.label')
      .data(data)
      .enter()
      .append('text')
      .attr('class', 'label')
      .attr('x', d => (x(d.severity) || 0) + x.bandwidth() / 2)
      .attr('y', d => y(d.count) - 5)
      .attr('text-anchor', 'middle')
      .style('fill', 'oklch(0.95 0.01 250)')
      .style('font-family', 'JetBrains Mono, monospace')
      .style('font-size', '13px')
      .style('font-weight', '500')
      .style('opacity', 0)
      .text(d => d.count)
      .transition()
      .duration(400)
      .delay((d, i) => i * 100 + 600)
      .style('opacity', 1)

    return () => {
      tooltip.remove()
    }
  }, [data])

  if (data.length === 0) {
    return (
      <Card className="p-8">
        <h3 className="text-lg font-semibold mb-4">Error Frequency Distribution</h3>
        <div className="flex items-center justify-center h-[300px] text-muted-foreground">
          No errors detected in log file
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-8">
      <h3 className="text-lg font-semibold mb-6">Error Frequency Distribution</h3>
      <div className="w-full">
        <svg ref={svgRef} />
      </div>
    </Card>
  )
}
