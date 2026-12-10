import { getPages } from "../lib/utils.js";

export const initPagination = ({ pages, fromRow, toRow, totalRows }, createPage) => {
    // @todo: #2.3 — подготовить шаблон кнопки для страницы и очистить контейнер
    const pageTemplate = pages.firstElementChild.cloneNode(true);
    pages.firstElementChild.remove();

    let pageCount = 1;

    const applyPagination = (query, state, action) => {
        const limit = Number(state.rowsPerPage);
        let page = Number(state.page) || 1;

        // @todo: #2.6 — обработать действия
        switch (action?.name) {
            case "prev":
                page = Math.max(1, page - 1);
                break;

            case "next":
                page = Math.min(Math.max(1, pageCount), page + 1);
                break;

            case "first":
                page = 1;
                break;

            case "last":
                page = Math.max(1, pageCount);
                break;
        }

        // @todo: #2.2 — передать номер страницы и размер страницы серверу
        return { ...query, limit, page };
    };

    const updatePagination = (total, { page, limit }) => {
        // @todo: #2.1 — посчитать количество страниц
        pageCount = Math.ceil(total / limit);

        // @todo: #2.4 — получить список видимых страниц и вывести их
        const visiblePages = pageCount > 0 ? getPages(page, pageCount, 5) : [];

        pages.replaceChildren(
            ...visiblePages.map((pageNumber) => {
                const el = pageTemplate.cloneNode(true);
                return createPage(el, pageNumber, pageNumber === page);
            })
        );

        // @todo: #2.5 — обновить статус пагинации
        const firstRow = (page - 1) * limit + 1;
        const hasRows = firstRow <= total;

        fromRow.textContent = hasRows ? firstRow : 0;
        toRow.textContent = hasRows ? Math.min(page * limit, total) : 0;
        totalRows.textContent = total;
    };

    return { applyPagination, updatePagination };
};