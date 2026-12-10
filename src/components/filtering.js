export function initFiltering(elements) {
    // Заполнить выпадающие списки данными из справочников.
    const updateIndexes = (indexes) => {
        Object.keys(indexes).forEach((elementName) => {
            const options = Object.values(indexes[elementName]).map((name) => {
                const option = document.createElement('option');

                option.textContent = name;
                option.value = name;

                return option;
            });

            elements[elementName].append(...options);
        });
    };

    const applyFiltering = (query, state, action) => {
        // @todo: #4.2 — обработать очистку поля
        if (action?.name === 'clear') {
            const input = action.parentElement.querySelector('input');

            if (input) {
                input.value = '';
            }
        }

        // @todo: #4.5 — добавить заполненные фильтры в запрос
        const filter = {};

        Object.keys(elements).forEach((key) => {
            const element = elements[key];

            if (
                element &&
                ['INPUT', 'SELECT'].includes(element.tagName) &&
                element.value
            ) {
                filter[`filter[${element.name}]`] = element.value;
            }
        });

        return { ...query, ...filter };
    };

    return { updateIndexes, applyFiltering };
}