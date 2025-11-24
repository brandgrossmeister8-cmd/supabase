// Конфигурация Supabase
const SUPABASE_URL = 'https://wnfxhidzvnlvwbbbbiyo.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InduZnhoaWR6dm5sdndiYmJiaXlvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5OTExMzMsImV4cCI6MjA3OTU2NzEzM30.GtW0tDn0PwMz1d6HUkg_DlOh2dHX7S4Q_nAe7ndg6SI';

// Инициализация Supabase клиента
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Ждем загрузки DOM перед инициализацией
document.addEventListener('DOMContentLoaded', () => {
    // Элементы DOM
    const expenseForm = document.getElementById('expenseForm');
    const messageDiv = document.getElementById('message');
    const expensesList = document.getElementById('expensesList');
    const totalAmountDiv = document.getElementById('totalAmount');
    const dateInput = document.getElementById('date');
    const groupByDateBtn = document.getElementById('groupByDate');
    const groupByCategoryBtn = document.getElementById('groupByCategory');

    // Текущий режим группировки
    let currentGrouping = 'date'; // 'date' или 'category'
    let allExpenses = []; // Храним все расходы для переключения группировки

    // Устанавливаем сегодняшнюю дату по умолчанию
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    dateInput.value = `${year}-${month}-${day}`;

    // Обработчик отправки формы
    expenseForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Получаем данные из формы
        const formData = {
            amount: parseFloat(document.getElementById('amount').value),
            category: document.getElementById('category').value,
            description: document.getElementById('description').value,
            date: document.getElementById('date').value
        };

        try {
            // Отправляем данные в Supabase
            const { error } = await supabase
                .from('expenses')
                .insert([formData]);

            if (error) throw error;

            // Показываем сообщение об успехе
            showMessage('Расход успешно добавлен!', 'success');

            // Очищаем форму
            expenseForm.reset();
            dateInput.value = `${year}-${month}-${day}`;

            // Обновляем список расходов
            loadExpenses();

        } catch (error) {
            console.error('Ошибка при добавлении расхода:', error);
            showMessage('Ошибка при добавлении расхода: ' + error.message, 'error');
        }
    });

    // Функция для отображения сообщений
    function showMessage(text, type) {
        messageDiv.textContent = text;
        messageDiv.className = `message ${type}`;
        messageDiv.classList.remove('hidden');

        // Скрываем сообщение через 3 секунды
        setTimeout(() => {
            messageDiv.classList.add('hidden');
        }, 3000);
    }

    // Функция для загрузки расходов
    async function loadExpenses() {
        try {
            const { data, error } = await supabase
                .from('expenses')
                .select('*')
                .order('date', { ascending: false });

            if (error) throw error;

            allExpenses = data; // Сохраняем данные для переключения группировки
            displayExpenses(data);
            calculateTotal(data);

        } catch (error) {
            console.error('Ошибка при загрузке расходов:', error);
            expensesList.innerHTML = '<p class="error">Ошибка при загрузке расходов</p>';
        }
    }

    // Функция для отображения расходов
    function displayExpenses(expenses) {
        if (!expenses || expenses.length === 0) {
            expensesList.innerHTML = '<p class="no-expenses">Пока нет расходов</p>';
            return;
        }

        if (currentGrouping === 'date') {
            displayByDate(expenses);
        } else {
            displayByCategory(expenses);
        }
    }

    // Группировка по датам
    function displayByDate(expenses) {
        const groupedExpenses = expenses.reduce((groups, expense) => {
            const date = expense.date;
            if (!groups[date]) {
                groups[date] = [];
            }
            groups[date].push(expense);
            return groups;
        }, {});

        let html = '';
        for (const [date, dateExpenses] of Object.entries(groupedExpenses)) {
            const dayTotal = dateExpenses.reduce((sum, exp) => sum + exp.amount, 0);

            html += `
                <div class="date-group">
                    <div class="date-header">
                        <span class="date-title">${formatDate(date)}</span>
                        <span class="date-total">${dayTotal.toFixed(2)} ₽</span>
                    </div>
                    <div class="date-expenses">
                        ${dateExpenses.map(expense => `
                            <div class="expense-item">
                                <div class="expense-details">
                                    <div class="expense-amount">${expense.amount.toFixed(2)} ₽</div>
                                    <span class="expense-category">${expense.category}</span>
                                    <div class="expense-description">${expense.description}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        expensesList.innerHTML = html;
    }

    // Группировка по категориям
    function displayByCategory(expenses) {
        const groupedExpenses = expenses.reduce((groups, expense) => {
            const category = expense.category;
            if (!groups[category]) {
                groups[category] = [];
            }
            groups[category].push(expense);
            return groups;
        }, {});

        let html = '';
        for (const [category, categoryExpenses] of Object.entries(groupedExpenses)) {
            const categoryTotal = categoryExpenses.reduce((sum, exp) => sum + exp.amount, 0);

            html += `
                <div class="date-group">
                    <div class="date-header">
                        <span class="date-title">${category}</span>
                        <span class="date-total">${categoryTotal.toFixed(2)} ₽</span>
                    </div>
                    <div class="date-expenses">
                        ${categoryExpenses.map(expense => `
                            <div class="expense-item">
                                <div class="expense-details">
                                    <div class="expense-amount">${expense.amount.toFixed(2)} ₽</div>
                                    <div class="expense-description">${expense.description}</div>
                                    <div class="expense-date">${formatDate(expense.date)}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        expensesList.innerHTML = html;
    }

    // Функция для подсчета общей суммы
    function calculateTotal(expenses) {
        const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
        totalAmountDiv.textContent = `Всего: ${total.toFixed(2)} ₽`;
    }

    // Функция для форматирования даты
    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('ru-RU', options);
    }

    // Обработчики кнопок группировки
    groupByDateBtn.addEventListener('click', () => {
        currentGrouping = 'date';
        groupByDateBtn.classList.add('active');
        groupByCategoryBtn.classList.remove('active');
        displayExpenses(allExpenses);
    });

    groupByCategoryBtn.addEventListener('click', () => {
        currentGrouping = 'category';
        groupByCategoryBtn.classList.add('active');
        groupByDateBtn.classList.remove('active');
        displayExpenses(allExpenses);
    });

    // Загружаем расходы при загрузке страницы
    loadExpenses();

    // Подписка на изменения в реальном времени (опционально)
    supabase
        .channel('expenses_changes')
        .on('postgres_changes',
            { event: '*', schema: 'public', table: 'expenses' },
            (payload) => {
                console.log('Изменение в таблице expenses:', payload);
                loadExpenses();
            }
        )
        .subscribe();
});
