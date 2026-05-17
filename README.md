# Simulador de Algoritmos de Sistemas Operativos

Proyecto final — Sistemas Operativos | VI Semestre | Ingeniería de Sistemas  
**CORHUILA — Corporación Universitaria del Huila | Neiva, Huila — 2026**

## Descripción

Simulador web interactivo que implementa los principales algoritmos de Sistemas Operativos, aplicados a un contexto universitario real. Desarrollado en HTML5, CSS3 y JavaScript puro, sin dependencias externas.

## Módulos

### 1. Round Robin — Administración de Procesos
Simula la planificación de CPU con quantum fijo aplicado al servidor de inscripción de materias. Muestra el diagrama de Gantt, tiempo de espera y tiempo de retorno de cada proceso.

### 2. Reemplazo de Página — Administración de Memoria (5 algoritmos)
Simula el acceso a expedientes académicos en la RAM del servidor universitario.
- FIFO (First In First Out)
- LRU (Least Recently Used)
- Óptimo
- Segunda Oportunidad
- LFU (Least Frequently Used)

### 3. Planificación de Disco — 4 algoritmos (Stallings, pág. 507)
Simula el acceso a archivos de calificaciones en el disco del servidor universitario.
- FIFO / FCFS
- SSTF (Shortest Seek Time First)
- SCAN (Algoritmo del Ascensor)
- C-SCAN (SCAN Circular)

### 4. Comparación
Ejecuta todos los algoritmos simultáneamente con los mismos datos y compara cuál es el más eficiente.

## Tecnologías
- HTML5 — estructura
- CSS3 — estilos y diseño
- JavaScript ES6 — lógica de algoritmos

## Estructura del proyecto
- index.html   → estructura HTML
- styles.css   → estilos y diseño
- script.js    → algoritmos en JavaScript
