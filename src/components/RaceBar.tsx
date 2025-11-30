import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { BenchmarkResult } from '../algorithms/types';

interface RaceBarProps {
    results: BenchmarkResult[];
}

export const RaceBar: React.FC<RaceBarProps> = ({ results }) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!svgRef.current || !containerRef.current) return;

        const width = containerRef.current.clientWidth;
        const height = 150;
        const margin = { top: 20, right: 30, bottom: 30, left: 100 };

        const svg = d3.select(svgRef.current);
        svg.selectAll("*").remove();

        if (results.length === 0) return;

        // Log scale for time because diff between Naive and DLX is huge
        const minTime = d3.min(results, d => d.timeMs) || 0.1;
        const maxTime = d3.max(results, d => d.timeMs) || 100;

        const x = d3.scaleLog()
            .domain([Math.max(0.01, minTime / 2), maxTime * 1.5])
            .range([margin.left, width - margin.right]);

        const y = d3.scaleBand()
            .domain(results.map(d => d.algorithm))
            .range([margin.top, height - margin.bottom])
            .padding(0.3);

        // Bars
        svg.selectAll("rect")
            .data(results)
            .join("rect")
            .attr("x", x(0.01)) // Start from effectively 0 on log scale
            .attr("y", d => y(d.algorithm)!)
            .attr("width", d => Math.max(0, x(d.timeMs) - x(0.01)))
            .attr("height", y.bandwidth())
            .attr("fill", d => d.success ? "#00f3ff" : "#ff003c")
            .attr("rx", 4);

        // Labels
        svg.append("g")
            .attr("transform", `translate(${margin.left},0)`)
            .call(d3.axisLeft(y).tickSize(0))
            .select(".domain").remove()
            .selectAll("text")
            .attr("fill", "#fff")
            .attr("font-family", "monospace");

        // Time Labels
        svg.selectAll(".label")
            .data(results)
            .join("text")
            .attr("class", "label")
            .attr("x", d => x(d.timeMs) + 5)
            .attr("y", d => y(d.algorithm)! + y.bandwidth() / 2)
            .attr("dy", "0.35em")
            .text(d => `${d.timeMs.toFixed(2)}ms ${!d.success ? '(CRASH)' : ''}`)
            .attr("fill", "#fff")
            .attr("font-size", "10px")
            .attr("font-family", "monospace");

        // X Axis
        svg.append("g")
            .attr("transform", `translate(0,${height - margin.bottom})`)
            .call(d3.axisBottom(x).ticks(5, ".1f"))
            .attr("color", "#1e1e2a");

    }, [results]);

    return (
        <div ref={containerRef} className="w-full h-[150px] bg-cyber-black border border-cyber-gray rounded-lg p-2 relative">
            <h3 className="absolute top-2 left-4 text-xs text-cyber-neon font-mono uppercase tracking-widest">Execution Time (Log Scale)</h3>
            <svg ref={svgRef} width="100%" height="100%" />
        </div>
    );
};
