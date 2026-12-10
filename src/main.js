import './fonts/ys-display/fonts.css';
import './style.css';

import { initData } from './data.js';
import { processFormData } from './lib/utils.js';
import { initTable } from './components/table.js';

// @todo: подключение
import { initPagination } from './components/pagination.js';
import { initSorting } from './components/sorting.js';
import { initFiltering } from './components/filtering.js';
import { initSearching } from './components/searching.js';

const api = initData();

/**
 * Сбор и обработка полей из таблицы
 * @returns {Object}
 */
function collectState() {
    const state = processFormData(new FormData(sampleTable.container));

    return {
        ...state,
        rowsPerPage: parseInt(state.rowsPerPage, 10),
        page: parseInt(state.page ?? 1, 10),
    };
}

/**
 * Заполнить шаблон кнопки страницы и отметить текущую страницу.
 */
function createPage(element, pageNumber, isCurrent) {
    const input = element.querySelector('input[type="radio"]');

    input.name = 'page';
    input.value = String(pageNumber);
    input.checked = isCurrent;

    const caption = element.querySelector('span');

    if (caption) {
        caption.textContent = String(pageNumber);
    } else {
        const textNode = Array.from(element.childNodes).find(
            (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim()
        );

        if (textNode) {
            textNode.textContent = String(pageNumber);
        } else {
            element.append(String(pageNumber));
        }
    }

    return element;
}

/**
 * Перерисовка состояния таблицы при любых изменениях
 * @param {HTMLButtonElement} [action]
 */
async function render(action) {
    const state = collectState(); // состояние полей из таблицы
    let query = {}; // здесь будут формироваться параметры запроса

    query = applySearching(query, state);
    query = applyFiltering(query, state, action);
    query = applySorting(query, state, action);
    query = applyPagination(query, state, action);

    // Запрашиваем данные с собранными параметрами.
    const { total, items } = await api.getRecords(query);

    updatePagination(total, query); // перерисовываем пагинатор
    sampleTable.render(items);
}

const sampleTable = initTable({
    tableTemplate: 'table',
    rowTemplate: 'row',
    before: ['search', 'header', 'filter'],
    after: ['pagination'],
}, render);

// @todo: инициализация
const applySorting = initSorting([
    sampleTable.header.elements.sortByDate,
    sampleTable.header.elements.sortByTotal,
]);

const { updateIndexes, applyFiltering } =
    initFiltering(sampleTable.filter.elements);

const applySearching = initSearching('search');

const { applyPagination, updatePagination } = initPagination(
    sampleTable.pagination.elements,
    createPage,
);

async function init() {
    const { sellers } = await api.getIndexes();

    updateIndexes({
        searchBySeller: sellers,
    });
}

const appRoot = document.querySelector('#app');
appRoot.appendChild(sampleTable.container);

init().then(() => render()).catch(console.error);