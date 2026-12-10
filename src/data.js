const BASE_URL = 'https://webinars.webdev.education-services.ru/sp7-api';

async function fetchJson(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Ошибка HTTP ${response.status} при запросе ${url}`);
    }

    return response.json();
}

export function initData() {
    // Кеш справочников и последнего успешного запроса.
    let indexesPromise;
    let lastQuery;
    let lastResult;

    // Загрузить справочники продавцов и покупателей.
    function getIndexes() {
        if (!indexesPromise) {
            indexesPromise = Promise.all([
                fetchJson(`${BASE_URL}/sellers`),
                fetchJson(`${BASE_URL}/customers`),
            ])
                .then(([sellers, customers]) => ({ sellers, customers }))
                .catch((error) => {
                    // После ошибки следующий вызов сможет повторить запрос.
                    indexesPromise = undefined;
                    throw error;
                });
        }

        return indexesPromise;
    }

    // Получить записи о продажах с сервера.
    async function getRecords(query, isUpdated = false) {
        const nextQuery = new URLSearchParams(query).toString();

        if (lastQuery === nextQuery && !isUpdated) {
            return lastResult;
        }

        const { sellers, customers } = await getIndexes();
        const records = await fetchJson(`${BASE_URL}/records?${nextQuery}`);

        // Привести строки к формату, который ожидает таблица.
        const result = {
            total: records.total,
            items: records.items.map((item) => ({
                id: item.receipt_id,
                date: item.date,
                seller: sellers[item.seller_id],
                customer: customers[item.customer_id],
                total: item.total_amount,
            })),
        };

        lastQuery = nextQuery;
        lastResult = result;

        return result;
    }

    return { getIndexes, getRecords };
}