function renderTable(data, tableBodyId, tableId, type) {
    const tableBody = document.getElementById(tableBodyId);
    const table = document.getElementById(tableId);

    tableBody.innerHTML = "";

    if (data.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">Нічого не знайдено</td>
            </tr>`;
        table.style.display = "table";
        return;
    }

    data.forEach(item => {
        let row = "";

        if (type === "category") {
            row = `
                <tr>
                    <td>${item.v_name}</td>
                    <td>${item.name}</td>
                    <td>${item.price}</td>
                    <td>${item.quantity}</td>
                    <td>${item.quality}</td>
                </tr>`;
        }

        if (type === "vendor") {
            row = `
                <tr>
                    <td>${item.c_name}</td>
                    <td>${item.name}</td>
                    <td>${item.price}</td>
                    <td>${item.quantity}</td>
                    <td>${item.quality}</td>
                </tr>`;
        }

        if (type === "price") {
            row = `
                <tr>
                    <td>${item.c_name}</td>
                    <td>${item.v_name}</td>
                    <td>${item.name}</td>
                    <td>${item.price}</td>
                    <td>${item.quantity}</td>
                    <td>${item.quality}</td>
                </tr>`;
        }

        tableBody.insertAdjacentHTML("beforeend", row);
    });

    table.style.display = "table";
}

async function loadItems(type, value, tableBodyId, tableId) {
    try {
        let url = "";

        if (type === "category") {
            url = `/api/items?type=category&value=${encodeURIComponent(value)}`;
        }

        if (type === "vendor") {
            url = `/api/items?type=vendor&value=${encodeURIComponent(value)}`;
        }

        if (type === "price") {
            url = `/api/items?type=price&min_price=${value.min_price}&max_price=${value.max_price}`;
        }

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Помилка мережі");
        }

        const data = await response.json();

        renderTable(data, tableBodyId, tableId, type);

    } catch (error) {
        console.error("Не вдалося завантажити товари:", error);
    }
}

async function init() {
    try {
        const response = await fetch("/api/start");
        const { categories, vendors } = await response.json();

        const categorySelect = document.getElementById("category");
        categories.forEach(item => {
            categorySelect.innerHTML += `<option value="${item.c_name}">${item.c_name}</option>`;
        });

        const vendorSelect = document.getElementById("vendor");
        vendors.forEach(item => {
            vendorSelect.innerHTML += `<option value="${item.v_name}">${item.v_name}</option>`;
        });

    } catch (error) {
        console.error("Помилка ініціалізації списків:", error);
    }
}

document.getElementById("category_btn").addEventListener("click", () => {
    const val = document.getElementById("category").value;

    loadItems(
        "category",
        val,
        "table_body_category",
        "table_category"
    );
});

document.getElementById("vendor_btn").addEventListener("click", () => {
    const val = document.getElementById("vendor").value;

    loadItems(
        "vendor",
        val,
        "table_body_vendor",
        "table_vendor"
    );
});

document.getElementById("price_btn").addEventListener("click", () => {
    const min_price = document.getElementById("min_price").value;
    const max_price = document.getElementById("max_price").value;

    loadItems(
        "price",
        { min_price, max_price },
        "table_body_price",
        "table_price"
    );
});

init();