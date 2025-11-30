import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { useStore } from '../store/useGridStore';

export const Seismograph: React.FC = () => {
    const { steps, historyIndex } = useStore();
    const svgRef = useRef<SVGSVGElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!svgRef.current || !containerRef.current) return;

        const width = containerRef.current.clientWidth;
        const height = 200;
        const margin = { top: 20, right: 20, bottom: 30, left: 40 };

        const svg = d3.select(svgRef.current);
        svg.selectAll("*").remove();

        // Data: Slice steps up to current history index
        const data = steps.slice(0, historyIndex + 1).map((s, i) => ({
            index: i,
            depth: s.depth
        }));

        if (data.length === 0) return;

        const x = d3.scaleLinear()
            .domain([0, Math.max(100, data.length)])
            .range([margin.left, width - margin.right]);

        const y = d3.scaleLinear()
            .domain([0, 81]) // Max depth is 81
            .range([height - margin.bottom, margin.top]);

        // Line generator
        const line = d3.line<{ index: number, depth: number }>()
            .x(d => x(d.index))
            .y(d => y(d.depth))
            .curve(d3.curveMonotoneX);

        // Axes
        svg.append("g")
            .attr("transform", `translate(0,${height - margin.bottom})`)
            .call(d3.axisBottom(x).ticks(5))
            .attr("color", "#1e1e2a");

        svg.append("g")
            .attr("transform", `translate(${margin.left},0)`)
            .call(d3.axisLeft(y).ticks(5))
            .attr("color", "#1e1e2a");

        // Path
        svg.append("path")
            .datum(data)
            .attr("fill", "none")
            .attr("stroke", "#00f3ff")
            .attr("stroke-width", 1.5)
            .attr("d", line);

        // Current position indicator
        if (data.length > 0) {
            const last = data[data.length - 1];
            svg.append("circle")
                .attr("cx", x(last.index))
                .attr("cy", y(last.depth))
                .attr("r", 4)
                .attr("fill", "#ff00ff")
                .attr("stroke", "#fff");
        }

    }, [steps, historyIndex]);

    return (
        <div ref={containerRef} className="w-full h-[200px] bg-cyber-black border border-cyber-gray rounded-lg p-2 relative overflow-hidden">
            <h3 className="absolute top-2 left-4 text-xs text-cyber-neon font-mono uppercase tracking-widest">Recursion Depth</h3>
            <svg ref={svgRef} width="100%" height="100%" viewBox="0 0 100% 200" className="overflow-visible" />
        </div>
    );
};
