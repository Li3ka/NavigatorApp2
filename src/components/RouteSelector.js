import React, { useState, useEffect, useRef } from 'react';
import GraphVisualizer from './GraphVisualizer';
import { dijkstra } from '../algorithm/Dijkstra';

function RouteSelector() {
  const [startPoint, setStartPoint] = useState(null);
  const [endPoint, setEndPoint] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [highlightPath, setHighlightPath] = useState([]);
  const [scale, setScale] = useState(1);
  const [error, setError] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [currentWeights, setCurrentWeights] = useState({});
  const [isAnimating, setIsAnimating] = useState(false);
  const [machinePosition, setMachinePosition] = useState(null);
  const [pathStats, setPathStats] = useState(null);
  const [verticesPassed, setVerticesPassed] = useState(0);
  
  const animationFrameRef = useRef(null);
  const lastTimeRef = useRef(0);
  const remainingPathRef = useRef([]);
  const visitedPathRef = useRef([]);
  
  const isAnimatingRef = useRef(false);
  const machinePositionRef = useRef(null);
  const graphDataRef = useRef(null);
  const endPointRef = useRef(null);
  const currentWeightsRef = useRef({});
  const verticesCheckCounterRef = useRef(0);
  const waitUntilRef = useRef(0);
  const isRecalculatingRef = useRef(false); // Защита от повторных вызовов

  useEffect(() => { isAnimatingRef.current = isAnimating; }, [isAnimating]);
  useEffect(() => { machinePositionRef.current = machinePosition; }, [machinePosition]);
  useEffect(() => { graphDataRef.current = graphData; }, [graphData]);
  useEffect(() => { endPointRef.current = endPoint; }, [endPoint]);
  useEffect(() => { currentWeightsRef.current = currentWeights; }, [currentWeights]);

  const ANIMATION_SPEED = 0.005; 
  const VERTEX_DELAY = 800;
  const RECALCULATION_DELAY = 1500; // Доп. задержка во время пересчёта

  useEffect(() => {
    const loadGraph = async () => {
      try {
        const locRes = await fetch('http://127.0.0.1:8000/api/graph/');
        const locData = await locRes.json();
        const weightRes = await fetch('http://127.0.0.1:8000/api/current_weights/');
        const weightData = await weightRes.json();

        const converted = convertGraphData(locData, weightData);
        setGraphData(converted);
        setCurrentWeights(weightData);
        console.log('✅ Граф загружен');
      } catch (err) {
        setError('Ошибка загрузки графа');
      }
    };
    loadGraph();
  }, []);

  const convertGraphData = (locData, weightData) => {
    const lats = locData.locations.map(l => l.latitude);
    const lngs = locData.locations.map(l => l.longitude);
    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);

    const toCanvas = (lat, lng, w = 800, h = 600) => ({
      x: ((lng - minLng) / (maxLng - minLng)) * w,
      y: (1 - (lat - minLat) / (maxLat - minLat)) * h
    });

    return {
      vertices: locData.locations.map(l => ({ id: l.id, name: l.name, ...toCanvas(l.latitude, l.longitude) })),
      edges: locData.edges.map(e => ({
        id: e.id, from: e.from, to: e.to,
        weight: weightData[e.id] || e.travel_time_minutes,
        distance_km: e.distance_km, travel_time_minutes: e.travel_time_minutes
      }))
    };
  };

  const handleVertexSelect = (id) => {
    if (id === startPoint) return setStartPoint(null);
    if (id === endPoint) return setEndPoint(null);
    if (startPoint === null) return setStartPoint(id);
    if (endPoint === null) return setEndPoint(id);
    setEndPoint(id);
  };

  const handleSearch = async () => {
    if (!startPoint || !endPoint || !graphData) return alert('Выберите точки');
    setLoading(true);
    setResult(null); setHighlightPath([]); setError(null); setPathStats(null);
    stopAnimation();
    verticesCheckCounterRef.current = 0; 
    visitedPathRef.current = [];
    remainingPathRef.current = [];

    try {
      const updatedEdges = graphData.edges.map(e => ({ ...e, weight: currentWeights[e.id] || e.weight }));
      const updatedGraph = { ...graphData, edges: updatedEdges };
      const res = dijkstra(updatedGraph, startPoint, endPoint);

      if (res.success) {
        setResult({ path: res.path, distance: res.distance });
        setHighlightPath(res.path);
        remainingPathRef.current = [...res.path];
        console.log('🛣️ Путь найден:', res.path.join(' -> '));
      } else {
        setError('Маршрут не найден');
      }
    } catch (e) {
      setError(`Ошибка: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const startAnimation = () => {
    if (remainingPathRef.current.length < 2 || !graphData) return;
    setIsAnimating(true);
    setVerticesPassed(0);
    visitedPathRef.current = [remainingPathRef.current[0]];
    waitUntilRef.current = 0;
    
    const start = graphData.vertices.find(v => v.id === remainingPathRef.current[0]);
    
    setMachinePosition({
      from: remainingPathRef.current[0],
      to: remainingPathRef.current[1],
      progress: 0,
      x: start.x,
      y: start.y
    });
    console.log('🚗 Старт движения');
  };

  const stopAnimation = () => {
    setIsAnimating(false);
    setMachinePosition(null);
    cancelAnimationFrame(animationFrameRef.current);
  };

  const randomizeTraffic = async () => {
    try {
      await fetch('http://127.0.0.1:8000/api/randomize_congestion/', { method: 'POST' });
      const res = await fetch('http://127.0.0.1:8000/api/current_weights/');
      const newWeights = await res.json();
      setCurrentWeights(newWeights);
      currentWeightsRef.current = newWeights;
      console.log('🎲 Трафик рандомизирован');
    } catch (e) {
      console.warn('Ошибка рандомизации', e);
    }
  };

  // 🔧 ИСПРАВЛЕННАЯ ФУНКЦИЯ ПЕРЕСЧЁТА
  const checkAndUpdateRoute = async () => {
    if (!isAnimatingRef.current || isRecalculatingRef.current) return;
    isRecalculatingRef.current = true;

    try {
      console.log('🔄 Проверка пробок после 3 вершин...');
      
      // Добавляем визуальную задержку, чтобы машинка "ждала" пересчёт
      waitUntilRef.current = Date.now() + VERTEX_DELAY + RECALCULATION_DELAY;
      
      await randomizeTraffic();

      // 🔍 КРИТИЧЕСКАЯ ПРОВЕРКА: если анимация остановилась пока ждали ответ
      if (!isAnimatingRef.current || !machinePositionRef.current || !graphDataRef.current || !endPointRef.current) {
        console.log('⚠️ Анимация завершена во время пересчёта, отмена');
        return;
      }

      const currentVertexId = machinePositionRef.current.from;
      const updatedEdges = graphDataRef.current.edges.map(e => ({ 
        ...e, 
        weight: currentWeightsRef.current[e.id] || e.weight 
      }));
      const updatedGraph = { ...graphDataRef.current, edges: updatedEdges };

      console.log(`🔍 Пересчет пути от ${currentVertexId} до ${endPointRef.current}...`);
      const newDijkstra = dijkstra(updatedGraph, currentVertexId, endPointRef.current);

      if (newDijkstra.success) {
        const newPath = newDijkstra.path;
        
        // Сравниваем с оставшимся путём
        const remainingPath = remainingPathRef.current.slice(remainingPathRef.current.indexOf(currentVertexId));
        const isPathChanged = JSON.stringify(newPath) !== JSON.stringify(remainingPath);

        if (isPathChanged) {
          console.log('🚧 ПРОБКА! Путь изменен:', newPath.join(' -> '));
          
          // ✅ ОБЕСПЕЧИВАЕМ НЕПРЕРЫВНОСТЬ: история + новый остаток (без дубля текущей точки)
          remainingPathRef.current = newPath;
          const fullVisualPath = [...visitedPathRef.current, ...newPath.slice(1)];
          
          setHighlightPath(fullVisualPath);
          setResult(prev => prev ? { ...prev, path: fullVisualPath } : null);
        } else {
          console.log('✅ Маршрут остался прежним');
        }
      }
    } catch (e) {
      console.warn('Ошибка обновления', e);
    } finally {
      isRecalculatingRef.current = false;
    }
  };

  useEffect(() => {
    if (!isAnimating || !machinePosition || !graphData) return;

    const animate = (currentTime) => {
      if (!lastTimeRef.current) lastTimeRef.current = currentTime;
      const dt = currentTime - lastTimeRef.current;
      lastTimeRef.current = currentTime;

      setMachinePosition(prev => {
        if (!prev) return null;

        const vFrom = graphData.vertices.find(v => v.id === prev.from);
        const vTo = graphData.vertices.find(v => v.id === prev.to);

        if (!vFrom || !vTo) { 
          finishAnimation();
          return prev; 
        }

        // Ждём, пока не истечёт время задержки (включая доп. время при пересчёте)
        if (currentTime < waitUntilRef.current) {
          return { ...prev, x: vTo.x, y: vTo.y, progress: 1 };
        }

        const newProgress = Math.min(prev.progress + ANIMATION_SPEED * (dt / 16), 1);
        const x = vFrom.x + (vTo.x - vFrom.x) * newProgress;
        const y = vFrom.y + (vTo.y - vFrom.y) * newProgress;

        if (newProgress >= 1 && prev.progress < 1) {
          const arrivedVertexId = prev.to;
          
          visitedPathRef.current = [...visitedPathRef.current, arrivedVertexId];
          setVerticesPassed(p => p + 1);
          
          remainingPathRef.current = remainingPathRef.current.slice(1);
          
          const fullVisualPath = [...visitedPathRef.current, ...remainingPathRef.current];
          setHighlightPath(fullVisualPath);
          
          verticesCheckCounterRef.current += 1;
          
          if (verticesCheckCounterRef.current >= 3) {
            verticesCheckCounterRef.current = 0;
            checkAndUpdateRoute();
          }

          if (remainingPathRef.current.length < 2) {
            finishAnimation();
            return prev;
          }

          waitUntilRef.current = currentTime + VERTEX_DELAY;
          return { ...prev, progress: 1, x: vTo.x, y: vTo.y };
        }

        if (newProgress >= 1 && currentTime >= waitUntilRef.current) {
          if (remainingPathRef.current.length < 2) {
            finishAnimation();
            return prev;
          }

          const nextFrom = remainingPathRef.current[0];
          const nextTo = remainingPathRef.current[1];

          if (!nextTo) {
            finishAnimation();
            return prev;
          }

          waitUntilRef.current = 0;

          return {
            from: nextFrom,
            to: nextTo,
            progress: 0,
            x: vTo.x,
            y: vTo.y
          };
        }

        return { ...prev, x, y, progress: newProgress };
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameRef.current);
  }, [isAnimating, machinePosition, graphData]);

  const finishAnimation = () => {
    stopAnimation();
    const stats = {
      totalTime: result?.distance || 0,
      verticesVisited: verticesPassed + 1,
      path: visitedPathRef.current
    };
    setPathStats(stats);
    console.log('🏁 Финиш!', stats);
  };

  const zoomIn = () => setScale(p => Math.min(p + 0.1, 3));
  const zoomOut = () => setScale(p => Math.max(p - 0.1, 0.3));
  const resetZoom = () => setScale(1);

  const refreshWeights = async () => {
    const res = await fetch('http://127.0.0.1:8000/api/current_weights/');
    setCurrentWeights(await res.json());
    console.log('🔄 Веса обновлены вручную');
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px', backgroundColor: '#fff', borderRadius: '10px', boxShadow: '0 0 15px rgba(0,0,0,0.1)' }}>
      <h2 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '20px' }}>Динамический навигатор</h2>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', marginBottom: '15px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '8px', flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 'bold' }}>Масштаб:</span>
        <button onClick={zoomOut} disabled={scale <= 0.3} style={{ padding: '5px 15px', backgroundColor: '#3498db', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>−</button>
        <span style={{ minWidth: '60px', textAlign: 'center', fontWeight: 'bold' }}>{Math.round(scale * 100)}%</span>
        <button onClick={zoomIn} disabled={scale >= 3} style={{ padding: '5px 15px', backgroundColor: '#3498db', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>+</button>
        <button onClick={resetZoom} style={{ padding: '5px 15px', backgroundColor: '#95a5a6', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Сброс</button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '15px', flexWrap: 'wrap' }}>
        <button onClick={refreshWeights} style={{ padding: '8px 16px', backgroundColor: '#3498db', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Обновить веса</button>
      </div>

      <GraphVisualizer 
        onSelectVertex={handleVertexSelect}
        startVertex={startPoint} endVertex={endPoint}
        highlightPath={highlightPath} scale={scale}
        graph={graphData} currentWeights={currentWeights}
        machinePosition={machinePosition}
      />

      <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <button onClick={handleSearch} disabled={!startPoint || !endPoint} style={{ padding: '10px 20px', backgroundColor: '#3498db', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
          Найти путь
        </button>
        {result && !isAnimating && (
          <button onClick={startAnimation} style={{ padding: '10px 20px', backgroundColor: '#2ecc71', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Начать маршрут</button>
        )}
        {isAnimating && (
          <button onClick={stopAnimation} style={{ padding: '10px 20px', backgroundColor: '#e74c3c', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Остановить</button>
        )}
        <button onClick={() => { setStartPoint(null); setEndPoint(null); setResult(null); setHighlightPath([]); stopAnimation(); }} style={{ padding: '10px 20px', backgroundColor: '#95a5a6', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Сбросить</button>
      </div>

      {pathStats && (
        <div style={{ marginTop: '20px', padding: '20px', backgroundColor: '#d5f5e3', borderRadius: '10px', border: '2px solid #2ecc71', textAlign: 'center' }}>
          <h3 style={{ color: '#27ae60', margin: '0 0 15px 0' }}>🏁 Путь завершен!</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
            <div style={{ padding: '10px', backgroundColor: '#fff', borderRadius: '5px' }}>
              <strong>Вершин:</strong> {pathStats.verticesVisited}
            </div>
            <div style={{ padding: '10px', backgroundColor: '#fff', borderRadius: '5px' }}>
              <strong>Время:</strong> {pathStats.totalTime.toFixed(2)} мин
            </div>
          </div>
        </div>
      )}

      {error && <div style={{ marginTop: '20px', color: 'red', textAlign: 'center' }}>{error}</div>}
    </div>
  );
}

export default RouteSelector;