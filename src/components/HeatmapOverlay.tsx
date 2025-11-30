import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { useStore } from '../store/useGridStore';

export const HeatmapOverlay: React.FC = () => {
    const { writes } = useStore();
    const svgRef = useRef<SVGSVGElement>(null);

    useEffect(() => {
        if (!svgRef.current) return;

        const svg = d3.select(svgRef.current);

        // Clear previous
        svg.selectAll("*").remove();

        const maxWrites = Math.max(...writes, 1);
        const colorScale = d3.scaleLinear<string>()
            .domain([0, maxWrites])
            .range(["rgba(0, 0, 0, 0)", "rgba(255, 0, 60, 0.5)"]); // Transparent to Red

        writes.forEach((count, index) => {
            if (count === 0) return;

            const row = Math.floor(index / 9);
            const col = index % 9;

            svg.append("rect")
                .attr("x", col * 40 + col) // Adjust for gap-px
                .attr("y", row * 40 + row)
                .attr("width", 40)
                .attr("height", 40)
                .attr("fill", colorScale(count))
                .style("pointer-events", "none");
        });

    }, [writes]);

    return (
        <svg
            ref={svgRef}
            className="absolute top-0 left-0 w-full h-full pointer-events-none z-0"
        />
    );
};
