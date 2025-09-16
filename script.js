document.addEventListener('DOMContentLoaded', () => {
    // --- STATE ---
    let allApartments = [];
    let isLoading = false;

    // --- DATA ---
    const quizData = [
        { key: 'type', question: "Какую квартиру вы рассматриваете?", options: ["Студия", "1-комнатная квартира", "2-комнатная квартира", "3-комнатная квартира"] },
        { key: 'finishing_type', question: "Какую отделку вы предпочитаете?", options: ["Квартира без ремонта", "Квартира с подготовкой к ремонту", "Квартира с ремонтом"] },
        { key: 'payment_method', question: "Как Вам удобно будет оплатить квартиру?", options: ["Наличные", "Ипотека", "Рассрочка 0% от застройщика"] },
        { key: 'purchase_time', question: "Когда планируете покупку квартиры?", options: ["В ближайший месяц", "В течение полугода", "Пока присматриваюсь"] }
    ];
    // ... (данные по акциям promotionsData остаются без изменений)
    const promotionsData = [ { id: 'promo1', image: 'images/promo1.jpg', title: 'Рассрочка от застройщика с выдачей ключей', shortDescription: 'Стартовый взнос всего 30%, и вы получаете ключи от своего нового дома!', fullDescription: `Стартовый взнос всего 30%, и вы получаете ключи от своего нового дома!\n\nУсловия рассрочки:\nСрок — 1 год с даты подписания предварительного договора.\n\nПосле первоначального взноса — гибкие платежи:\n• Равными частями.\n• Либо от 30 000 рублей с окончательным расчетом в конце срока.\n\nВ дальнейшем вы можете оформить семейную ипотеку, включая донорскую программу, на более выгодных условиях!\nУспейте выбрать лучший вариант для себя — комфортное жилье стало ближе!` }, { id: 'promo2', image: 'images/promo2.jpg', title: 'Скидка до 700 000 руб. на покупку квартиры', shortDescription: 'Суммируйте акции и программы лояльности для максимальной выгоды!', fullDescription: `— 2-комнатные квартиры — скидка 300 тысяч рублей;\n— 3-комнатные квартиры — скидка 400 тысяч рублей.\n\nАкция может быть просуммирована со следующими действующими программами лояльности и специальными предложениями:\n— «СВО. Скидка 3% для ветеранов боевых действий»;\n— «Скидка 2% для военнослужащих»;\n— «Скидка 3% для многодетных семей»;\n— «Скидка 2% для врачей»;\n— «Скидка 2% для учителей»;\n— Скидки 2-х и более участников не суммируются.\n\nТаким образом, максимальная выгода при покупке квартиры может составить 700 тысяч рублей!\n\nРасчет с учетом суммирования скидок:\nСтоимость квартиры: Трехкомнатная №144 стоимость 10 286 700 руб.\n1. Программа лояльности для многодетных семей 3%\n2. Акция «Время действовать» - 400 000 рублей\n1 скидка: 3% от 10 286 700 руб. составляет 308 601 руб.\n2 скидка: 308 601 руб. + 400 000 руб. = 708 601 руб.\nИтоговая стоимость: 9 578 099 рублей.` }, { id: 'promo3', image: 'images/promo3.jpg', title: 'Семейная и IT ипотека от 4%', shortDescription: 'Выгодные государственные программы для семей и IT-специалистов.', fullDescription: `Воспользуйтесь уникальными условиями государственных программ и станьте владельцем новой квартиры на максимально выгодных условиях.\n\n**Семейная ипотека от 4%**\nПрограмма для семей с детьми, позволяющая приобрести жилье по льготной ставке. Идеальное решение для расширения жилой площади и комфортной жизни.\n\n**IT-ипотека от 4%**\nСпециальные условия для сотрудников аккредитованных IT-компаний. Низкая процентная ставка и комфортные ежемесячные платежи делают покупку квартиры еще доступнее.\n\nНе упустите свой шанс! Наши менеджеры помогут вам разобраться во всех деталях и подобрать наиболее подходящую программу.` } ];

    // --- ELEMENTS ---
    const app = document.getElementById('app');
    const menuButtons = document.querySelectorAll('.menu-button');
    const catalogList = document.getElementById('catalog-list');
    const tabButtons = document.querySelectorAll('.tab-button');
    const quizResultsList = document.getElementById('quiz-results-list');
    const apartmentDetailScreen = document.getElementById('apartment-detail-screen');

    // --- DATA FETCHING ---
    async function fetchApartments() {
        if (allApartments.length > 0) return; // Fetch only once
        if (isLoading) return;
        isLoading = true;
        try {
            // URL к нашей серверной функции
            const response = await fetch('/.netlify/functions/apartments');
            if (!response.ok) throw new Error('Network response was not ok');
            allApartments = await response.json();
            renderCatalog('all'); // Render all apartments by default
        } catch (error) {
            console.error("Failed to fetch apartments:", error);
            catalogList.innerHTML = `<div class="loader">Ошибка загрузки данных. Попробуйте позже.</div>`;
        } finally {
            isLoading = false;
        }
    }

    // --- RENDERING ---
    function renderApartmentCard(apartment) {
        return `
            <div class="apartment-card" data-apartment-id="${apartment.id}">
                <img src="${apartment.layout_image}" alt="Планировка">
                <div class="apartment-card-content">
                    <h3>${apartment.type}, ${apartment.area} м²</h3>
                    <p>Этаж: ${apartment.floor}</p>
                    <p><strong>${new Intl.NumberFormat('ru-RU').format(apartment.price)} ₽</strong></p>
                </div>
            </div>
        `;
    }

    function renderCatalog(typeFilter) {
        let filteredApartments = allApartments;
        if (typeFilter !== 'all') {
            filteredApartments = allApartments.filter(apt => apt.type === typeFilter);
        }
        if (filteredApartments.length === 0) {
            catalogList.innerHTML = `<div class="loader">Нет квартир по вашему запросу.</div>`;
            return;
        }
        catalogList.innerHTML = filteredApartments.map(renderApartmentCard).join('');
    }
    
    function renderApartmentDetail(apartmentId) {
        const apartment = allApartments.find(apt => apt.id == apartmentId);
        if (!apartment) return;

        apartmentDetailScreen.innerHTML = `
            <button class="back-button" data-target="PREVIOUS_SCREEN">← Назад</button>
            <img src="${apartment.layout_image}" alt="Планировка" class="apartment-detail-image">
            <div class="apartment-detail-info">
                <h1>${apartment.type}, ${apartment.area} м²</h1>
                <div class="price">${new Intl.NumberFormat('ru-RU').format(apartment.price)} ₽</div>
                <div class="params">
                    <div class="param">
                        <p>Комнат</p>
                        <h4>${apartment.rooms === 0 ? 'Студия' : apartment.rooms}</h4>
                    </div>
                    <div class="param">
                        <p>Этаж</p>
                        <h4>${apartment.floor}</h4>
                    </div>
                     <div class="param">
                        <p>Площадь</p>
                        <h4>${apartment.area} м²</h4>
                    </div>
                     <div class="param">
                        <p>Отделка</p>
                        <h4>${apartment.finishing_type.replace('Квартира ', '')}</h4>
                    </div>
                </div>
                <h2>Описание</h2>
                <p class="description">${apartment.description}</p>
            </div>
            <button class="main-btn">Оставить заявку</button>
        `;
        showScreenById('apartment-detail-screen', true);
    }


    // --- NAVIGATION ---
    let previousScreenId = 'home-screen';
    function showScreenById(screenId, isDetail = false) {
        const currentActive = document.querySelector('.screen.active');
        if (currentActive && !isDetail) {
             previousScreenId = currentActive.id;
        }
        
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');

        const isMainScreen = Array.from(menuButtons).some(btn => btn.dataset.target === screenId);
        document.querySelector('.bottom-menu').style.display = isMainScreen ? 'flex' : 'none';
        app.style.paddingBottom = isMainScreen ? 'var(--menu-height)' : '0';

        if (isMainScreen) {
             menuButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.target === screenId));
        }

        if (screenId === 'catalog-screen') {
            fetchApartments();
        }
    }
    
    // --- QUIZ LOGIC ---
    let userAnswers = {};
    let currentQuestionIndex = 0;
    
    function finishQuiz() {
        console.log("Quiz Finished! User answers:", userAnswers);
        // Algorithm for quiz results
        const filtered = allApartments.filter(apt => 
            apt.type === userAnswers.type &&
            apt.finishing_type === userAnswers.finishing_type
        );
        const top4 = filtered.slice(0, 4);
        
        if (top4.length > 0) {
            quizResultsList.innerHTML = top4.map(renderApartmentCard).join('');
        } else {
            quizResultsList.innerHTML = `<div class="loader">К сожалению, по вашему запросу ничего не найдено. Попробуйте изменить параметры в общем каталоге.</div>`;
        }
        showScreenById('quiz-results-screen');
    }
    
    // --- EVENT LISTENERS ---
    document.addEventListener('click', (event) => {
        // ... (логика для акций и кнопок назад)
        const promoCard = event.target.closest('.promo-card');
        if (promoCard) { showScreenById(promoCard.dataset.target, true); return; }
        const backButton = event.target.closest('.back-button');
        if (backButton) { showScreenById(backButton.dataset.target === 'PREVIOUS_SCREEN' ? previousScreenId : backButton.dataset.target); return; }
        const apartmentCard = event.target.closest('.apartment-card');
        if (apartmentCard) { renderApartmentDetail(apartmentCard.dataset.apartmentId); return; }
    });

    menuButtons.forEach(button => button.addEventListener('click', () => showScreenById(button.dataset.target)));
    tabButtons.forEach(button => button.addEventListener('click', () => {
        tabButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        renderCatalog(button.dataset.type);
    }));
    
    // ... (старая логика запуска квиза и его прохождения остается)
    document.getElementById('start-quiz-btn').addEventListener('click', startQuiz);
    function startQuiz() {
        if(allApartments.length === 0) { // Ensure apartments are loaded before quiz
            alert("Каталог квартир еще загружается, подождите пару секунд и попробуйте снова.");
            fetchApartments();
            return;
        }
        currentQuestionIndex = 0;
        userAnswers = {};
        showScreenById('quiz-screen');
        displayQuestion();
    }
    function displayQuestion() {
        if (currentQuestionIndex >= quizData.length) { finishQuiz(); return; }
        const currentQuestion = quizData[currentQuestionIndex];
        const progressPercentage = (currentQuestionIndex / quizData.length) * 100;
        document.getElementById('progress-bar').style.width = `${progressPercentage}%`;
        document.getElementById('progress-text').textContent = `Вопрос ${currentQuestionIndex + 1} из ${quizData.length}`;
        document.getElementById('quiz-content').innerHTML = `<div class="quiz-question">${currentQuestion.question}</div><div class="quiz-options">${currentQuestion.options.map(option => `<button class="option-btn">${option}</button>`).join('')}</div>`;
        document.querySelectorAll('.option-btn').forEach(button => button.addEventListener('click', handleOptionClick));
    }
    function handleOptionClick(event) {
        const selectedOption = event.target.textContent;
        const questionKey = quizData[currentQuestionIndex].key;
        userAnswers[questionKey] = selectedOption;
        currentQuestionIndex++;
        displayQuestion();
    }


    // --- INITIALIZE ---
    // ... (загрузка акций и тд)
    document.getElementById('promotions-list').innerHTML = promotionsData.map(p => `<div class="promo-card" data-target="${p.id}"><img src="${p.image}" alt="${p.title}"><div class="promo-card-content"><h3>${p.title}</h3><p>${p.shortDescription}</p></div></div>`).join('');
    document.getElementById('promotion-detail-container').innerHTML = promotionsData.map(p => `<div id="${p.id}" class="screen promotion-detail-screen static-screen"><button class="back-button" data-target="promotions-screen">← Назад к акциям</button><h1>${p.title}</h1><div class="promotion-detail-content"><p>${p.fullDescription}</p></div><button class="main-btn">Консультация</button></div>`).join('');
    try { window.Telegram.WebApp.ready(); window.Telegram.WebApp.expand(); } catch (e) { console.error("TG Web App script failed."); }
});