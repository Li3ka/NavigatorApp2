import React, { useRef, useEffect, useState, useCallback } from 'react';

const GraphVisualizer = ({ 
  onSelectVertex, 
  startVertex, 
  endVertex, 
  highlightPath = [], 
  scale = 1,
  graph,
  currentWeights = {},
  machinePosition = null
}) => {
  const canvasRef = useRef(null);

  const BASE_CANVAS_WIDTH = 1000;
  const BASE_CANVAS_HEIGHT = 800;
  const BASE_VERTEX_RADIUS = 10;
  const BASE_LINE_WIDTH = 3;
  const BASE_HIGHLIGHT_LINE_WIDTH = 4;

  const CANVAS_WIDTH = BASE_CANVAS_WIDTH * scale;
  const CANVAS_HEIGHT = BASE_CANVAS_HEIGHT * scale;
  const VERTEX_RADIUS = BASE_VERTEX_RADIUS * scale;
  const LINE_WIDTH = BASE_LINE_WIDTH * scale;
  const HIGHLIGHT_LINE_WIDTH = BASE_HIGHLIGHT_LINE_WIDTH * scale;

  // Проверка, является ли ребро частью маршрута
  const isEdgeInPath = useCallback((fromId, toId) => {
    if (!highlightPath) return false;
    for (let i = 0; i < highlightPath.length - 1; i++) {
      if ((highlightPath[i] === fromId && highlightPath[i + 1] === toId) ||
          (highlightPath[i] === toId && highlightPath[i + 1] === fromId)) {
        return true;
      }
    }
    return false;
  }, [highlightPath]);

  // Найти вершину по координатам
  const findVertexAtPosition = useCallback((x, y) => {
    if (!graph) return null;
    return graph.vertices.find(vertex => {
      const scaledX = vertex.x * scale;
      const scaledY = vertex.y * scale;
      const dx = x - scaledX;
      const dy = y - scaledY;
      return Math.sqrt(dx * dx + dy * dy) <= VERTEX_RADIUS;
    });
  }, [graph, scale, VERTEX_RADIUS]);

  const handleCanvasClick = useCallback((e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const vertex = findVertexAtPosition(x, y);
    if (vertex) onSelectVertex(vertex.id);
  }, [findVertexAtPosition, onSelectVertex]);

  // Отрисовка машинки
  const drawMachine = useCallback((ctx, pos) => {
    if (!pos || pos.x === undefined) return;
    
    const { x, y } = pos;
    
    // Тень
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 3;
    
    // Тело
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    
    // Белая обводка
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Крыша
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(x - 9, y - 6);
    ctx.lineTo(x + 9, y - 6);
    ctx.lineTo(x + 7, y + 3);
    ctx.lineTo(x - 7, y + 3);
    ctx.closePath();
    ctx.fill();
    
    // Колеса
    ctx.fillStyle = '#2c3e50';
    ctx.beginPath(); ctx.arc(x - 6, y + 11, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 6, y + 11, 4, 0, Math.PI * 2); ctx.fill();
    
    // Фары
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath(); ctx.arc(x - 7, y - 3, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 7, y - 3, 3, 0, Math.PI * 2); ctx.fill();
  }, []);

  // ОСНОВНАЯ ОТРИСОВКА
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !graph) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.save();
    ctx.scale(scale, scale);

    // Рисуем рёбра
    if (graph.edges) {
      graph.edges.forEach(edge => {
        const fromVertex = graph.vertices.find(v => v.id === edge.from);
        const toVertex = graph.vertices.find(v => v.id === edge.to);
        
        if (fromVertex && toVertex) {
          const isHighlighted = isEdgeInPath(edge.from, edge.to);
          // Для отрисовки используем актуальный вес из props
          const weight = currentWeights[edge.id] || edge.weight || 1;
          
          ctx.strokeStyle = isHighlighted ? '#e74c3c' : '#bdc3c7';
          ctx.lineWidth = isHighlighted ? HIGHLIGHT_LINE_WIDTH : LINE_WIDTH;
          ctx.shadowColor = isHighlighted ? 'rgba(231, 76, 60, 0.3)' : 'transparent';
          ctx.shadowBlur = isHighlighted ? 10 / scale : 0;
          
          ctx.beginPath();
          ctx.moveTo(fromVertex.x, fromVertex.y);
          ctx.lineTo(toVertex.x, toVertex.y);
          ctx.stroke();
          
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
        }
      });
    }

    // Рисуем вершины
    if (graph.vertices) {
      graph.vertices.forEach(vertex => {
        const isInPath = highlightPath && highlightPath.includes(vertex.id);
        const isStart = vertex.id === startVertex;
        const isEnd = vertex.id === endVertex;
        
        ctx.beginPath();
        ctx.arc(vertex.x, vertex.y, BASE_VERTEX_RADIUS + (isInPath ? 2 / scale : 0), 0, Math.PI * 2);
        
        let color = '#3498db';
        if (isStart) color = '#2ecc71';
        else if (isEnd) color = '#e74c3c';
        else if (isInPath) color = '#f39c12';
        
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = isInPath ? '#c0392b' : '#2c3e50';
        ctx.lineWidth = (isInPath ? 2 : 1) / scale;
        ctx.stroke();
        
        ctx.fillStyle = '#fff';
        ctx.font = `bold ${12 / scale}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(vertex.id.toString(), vertex.x, vertex.y);
      });
    }

    // Рисуем машинку
    if (machinePosition) {
      drawMachine(ctx, machinePosition);
    }

    ctx.restore();
  }, [graph, scale, highlightPath, startVertex, endVertex, currentWeights, machinePosition, drawMachine, isEdgeInPath, CANVAS_WIDTH, CANVAS_HEIGHT, VERTEX_RADIUS, LINE_WIDTH, HIGHLIGHT_LINE_WIDTH, BASE_VERTEX_RADIUS]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.addEventListener('click', handleCanvasClick);
    return () => canvas.removeEventListener('click', handleCanvasClick);
  }, [handleCanvasClick]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
      <div style={{ position: 'relative', width: CANVAS_WIDTH, height: CANVAS_HEIGHT, border: '2px solid #3498db', borderRadius: '10px', backgroundColor: '#f8f9fa', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} style={{ cursor: 'pointer', display: 'block' }} />
      </div>
    </div>
  );
};

export default GraphVisualizer;