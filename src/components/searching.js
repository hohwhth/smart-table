
import { rules, createComparison } from "../lib/compare.js";

export function initSearching(searchField) {

    const compare = createComparison(
        ['skipEmptyTargetValues'],
        [
            rules.searchMultipleFields(
                searchField,
                ['date', 'customer', 'seller'],
                false
            )
        ]
    );

    return (query, state) => {
    // Прочитать значение поля поиска.
    const search = state[searchField];

    // Добавить поисковый запрос, если поле заполнено.
    if (!search) {
        return query;
    }

    return { ...query, search }
    };
};