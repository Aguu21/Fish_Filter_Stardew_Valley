console.log("[Stardew Filter] Script cargado.");

function initFilter() {
    console.log("[Stardew Filter] Iniciando función initFilter...");
    
    const tables = document.querySelectorAll('table.wikitable');
    let targetTable = null;
    for (let i = 0; i < tables.length; i++) {
        if (tables[i].innerText.includes('Localización') && tables[i].innerText.includes('Estación')) {
            targetTable = tables[i];
            console.log("[Stardew Filter] ✅ Tabla objetivo encontrada en el índice:", i);
            break;
        }
    }

    if (!targetTable) {
        console.error("[Stardew Filter] ❌ No se encontró la tabla de pescados.");
        return;
    }

    const style = document.createElement('style');
    style.textContent = `
        #stardew-fish-filter-container {
            background-color: rgba(255, 255, 255, 0.58);
            border: 1px solid #a2a9b1;
            border-radius: 4px;
            padding: 12px 15px;
            margin-bottom: 15px;
            display: flex;
            gap: 20px;
            flex-wrap: wrap;
            align-items: flex-end;
            font-family: sans-serif;
            box-shadow: 0 1px 3px rgba(0,0,0,0.05);
            backdrop-filter: blur(4px);
        }
        .filter-group {
            display: flex;
            flex-direction: column;
        }
        .filter-group label {
            font-weight: bold;
            font-size: 13px;
            margin-bottom: 4px;
            color: #202122;
        }
        .filter-group select {
            padding: 6px 10px;
            border: 1px solid #a2a9b1;
            border-radius: 2px;
            font-size: 14px;
            background-color: #ffffff;
            cursor: pointer;
            min-width: 160px;
            transition: border-color 0.2s, box-shadow 0.2s;
        }
        .filter-group select:hover {
            border-color: #72777d;
        }
        .filter-group select:focus {
            outline: 0;
            border-color: #36c;
            box-shadow: inset 0 0 0 1px #36c, 0 0 0 1px #36c;
        }
    `;
    document.head.appendChild(style);

    const filterContainer = document.createElement('div');
    filterContainer.id = 'stardew-fish-filter-container';

    const filters = [
        { id: 'filter-location', label: 'Localización:', colIndex: 6, isLocation: true },
        { id: 'filter-season', label: 'Estación:', colIndex: 8, isSeason: true },
        { id: 'filter-weather', label: 'Clima:', colIndex: 9, isWeather: true }
    ];

    const filterElements = {};

    filters.forEach(f => {
        const wrapper = document.createElement('div');
        wrapper.className = 'filter-group';

        const label = document.createElement('label');
        label.textContent = f.label;
        label.setAttribute('for', f.id);

        const select = document.createElement('select');
        select.id = f.id;

        const defaultOption = document.createElement('option');
        defaultOption.value = 'all';
        defaultOption.textContent = 'Cualquiera';
        select.appendChild(defaultOption);

        if (f.isSeason) {
            const seasonOrder = ['Primavera', 'Verano', 'Otoño', 'Invierno'];
            seasonOrder.forEach(season => {
                const opt = document.createElement('option');
                opt.value = season;
                opt.textContent = season;
                select.appendChild(opt);
            });
        } else if (f.isWeather) {
            const weatherOrder = ['Sol', 'Lluvia', 'Viento'];
            weatherOrder.forEach(w => {
                const opt = document.createElement('option');
                opt.value = w;
                opt.textContent = w;
                select.appendChild(opt);
            });
        } else if (f.isLocation) {
            const locationOrder = [
                'Lago de la montaña',
                'Océano',
                'Río (Bosque)',
                'Río (Pueblo)',
                'Bosque (Estanque)',
                'El Desierto',
                'Isla Jengibre',
                'Isla Jengibre (océano)',
                'Isla Jengibre (Estanque y Rio)',
                'Cueva pirata (Isla Jengibre)',
                'Pantano de la Bruja',
                'Las cloacas',
                'Mazmorra del volcán',
                'Las Minas',
                'Bosque Tizón',
                'Madriguera de bichos mutantes',
                'Estanque del Bosque secreto',
                'Granja forestal'
            ];
            locationOrder.forEach(loc => {
                const opt = document.createElement('option');
                opt.value = loc;
                opt.textContent = loc;
                select.appendChild(opt);
            });
        }

        wrapper.appendChild(label);
        wrapper.appendChild(select);
        filterContainer.appendChild(wrapper);
        filterElements[f.id] = { select, colIndex: f.colIndex, ...f };
    });

    targetTable.parentNode.insertBefore(filterContainer, targetTable);

    const rows = Array.from(targetTable.querySelectorAll('tbody tr'));

    function applyFilters() {
        const activeFilters = {};
        for (const [id, data] of Object.entries(filterElements)) {
            if (data.select.value !== 'all') {
                activeFilters[id] = data.select.value;
            }
        }

        const selectedLocation = activeFilters['filter-location'];
        const selectedSeason = activeFilters['filter-season'];

        rows.forEach(row => {
            if (row.querySelector('th')) {
                row.style.display = '';
                return;
            }
            
            let show = true;
            
            for (const [filterId, filterVal] of Object.entries(activeFilters)) {
                const data = filterElements[filterId];
                const cell = row.cells[data.colIndex];
                if (!cell) continue;
                
                const cellText = cell.innerHTML;
                const cellTextLower = cellText.toLowerCase();
                
                if (data.isSeason) {
                    let seasonMatch = false;
                    
                    if (cellText.includes('Cualquiera')) {
                        seasonMatch = true;
                    } else if (cellText.includes(filterVal)) {
                        seasonMatch = true;
                    } else if (selectedLocation && selectedLocation.includes('Isla Jengibre')) {
                        if (cellText.includes('Todas las Estaciones') && cellText.includes('Isla Jengibre')) {
                            seasonMatch = true;
                        } else if (cellText.includes('siempre disponible') && cellText.includes('Isla Jengibre')) {
                            seasonMatch = true;
                        }
                    }
                    
                    if (!seasonMatch) {
                        show = false;
                    }
                } else if (data.isLocation) {
                    let locationMatch = false;
                    
                    // Lógica especial para Isla Jengibre
                    if (filterVal === 'Isla Jengibre') {
                        // General: incluye todas las variantes
                        if (cellTextLower.includes('isla jengibre')) {
                            locationMatch = true;
                        }
                    } else if (filterVal === 'Isla Jengibre (océano)') {
                        if (cellTextLower.includes('isla jengibre') && cellTextLower.includes('océano')) {
                            locationMatch = true;
                        }
                    } else if (filterVal === 'Isla Jengibre (Estanque y Rio)') {
                        if (cellTextLower.includes('isla jengibre') && 
                            (cellTextLower.includes('estanque') || cellTextLower.includes('rio'))) {
                            locationMatch = true;
                        }
                    } else if (filterVal === 'Cueva pirata (Isla Jengibre)') {
                        if (cellTextLower.includes('cueva pirata')) {
                            locationMatch = true;
                        }
                    } else if (filterVal === 'Río (Pueblo)') {
                        if (cellTextLower.includes('río') || cellTextLower.includes('rio')) {
                            if (cellTextLower.includes('pueblo')) {
                                locationMatch = true;
                            }
                        }
                    } else if (filterVal === 'Río (Bosque)') {
                        if (cellTextLower.includes('río') || cellTextLower.includes('rio')) {
                            if (cellTextLower.includes('bosque') || cellTextLower.includes('cascadas')) {
                                locationMatch = true;
                            }
                        }
                    } else if (filterVal === 'Bosque Tizón') {
                        if (cellTextLower.includes('bosque tizón') || cellTextLower.includes('cascadas')) {
                            locationMatch = true;
                        }
                    } else if (filterVal === 'Estanque del Bosque secreto') {
                        if (cellTextLower.includes('estanque del bosque secreto') || 
                            cellTextLower.includes('bosque secreto')) {
                            locationMatch = true;
                        }
                    } else {
                        // Búsqueda genérica
                        if (cellTextLower.includes(filterVal.toLowerCase())) {
                            locationMatch = true;
                        }
                    }
                    
                    if (!locationMatch) {
                        show = false;
                    }
                } else if (data.isWeather) {
                    if (!cellText.includes(filterVal) && !cellText.includes('Cualquiera')) {
                        show = false;
                    }
                }
                
                if (!show) break;
            }
            
            row.style.display = show ? '' : 'none';
        });
    }

    for (const data of Object.values(filterElements)) {
        data.select.addEventListener('change', applyFilters);
    }

    console.log("[Stardew Filter] 🎉 ¡Inicialización completada con éxito!");
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFilter);
} else {
    initFilter();
}